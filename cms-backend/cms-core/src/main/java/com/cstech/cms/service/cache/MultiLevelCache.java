package com.cstech.cms.service.cache;

import com.cstech.cms.context.TenantContext;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.Cache;
import org.springframework.cache.caffeine.CaffeineCache;
import org.springframework.data.redis.cache.RedisCache;
import org.springframework.data.redis.core.RedisTemplate;

import java.util.concurrent.Callable;

/**
 * Multi-Level Cache Implementation
 * 
 * This class implements a 2-level caching strategy combining:
 * - L1 Cache: Caffeine (local, ultra-fast)
 * - L2 Cache: Redis (distributed, consistent)
 * 
 * Cache Read Flow:
 * 1. Check L1 (Caffeine) - if hit, return immediately (~1ms)
 * 2. Check L2 (Redis) - if hit, backfill L1 and return (~5-10ms)
 * 3. Cache Miss - fetch from source, populate both caches (~50-200ms)
 * 
 * Cache Write Flow:
 * 1. Update both L1 and L2 caches
 * 2. Publish invalidation message to other instances
 * 3. Other instances clear their L1 cache on receiving message
 * 
 * This provides the best of both worlds:
 * - Speed of local cache (L1)
 * - Consistency of distributed cache (L2)
 * - Automatic synchronization across instances
 * 
 * L1 Eviction Handling:
 * - When L1 reaches 500 entries, least frequently used entries are evicted
 * - Evicted entries remain in L2 cache
 * - Next access to evicted entry triggers L2 hit and L1 backfill
 * - Uses Window TinyLFU algorithm for intelligent eviction
 */
@Slf4j
public class MultiLevelCache implements Cache {

    private final String name;
    private final CaffeineCache l1Cache;
    private final RedisCache l2Cache;
    private final RedisTemplate<String, Object> redisTemplate;
    private final String syncTopic;

    /**
     * Constructs a new MultiLevelCache instance.
     * 
     * @param name The cache name (used for logging and identification)
     * @param l1Cache The L1 Caffeine cache (local, fast)
     * @param l2Cache The L2 Redis cache (distributed, consistent)
     * @param redisTemplate Redis template for pub/sub messaging
     * @param syncTopic Redis topic for cache synchronization
     */
    public MultiLevelCache(String name, CaffeineCache l1Cache, RedisCache l2Cache, RedisTemplate<String, Object> redisTemplate, String syncTopic) {
        this.name = name;
        this.l1Cache = l1Cache;
        this.l2Cache = l2Cache;
        this.redisTemplate = redisTemplate;
        this.syncTopic = syncTopic;
    }

    @Override
    public String getName() {
        return name;
    }

    @Override
    public Object getNativeCache() {
        return l1Cache.getNativeCache();
    }

    /**
     * Retrieves a value from the cache following the L1 → L2 → Source pattern.
     * 
     * @param key The cache key
     * @return ValueWrapper containing the cached value, or null if not found
     * 
     * Flow:
     * 1. Check L1 cache (fastest) - if hit, log and return immediately (~1ms)
     * 2. Check L2 cache (medium speed) - if hit, backfill L1 and return (~5-10ms)
     * 3. Cache miss - return null to trigger source fetch (~50-200ms)
     * 
     * Backfill ensures frequently accessed data is available in L1 for future requests.
     * This provides optimal performance by keeping hot data in the fastest cache.
     */
    @Override
    public ValueWrapper get(Object key) {
        Object scopedKey = tenantScopedKey(key);

        // 1. Check L1 (Caffeine) - Ultra-fast local cache
        ValueWrapper wrapper = l1Cache.get(scopedKey);
        if (wrapper != null) {
            log.info("Cache Hit (L1 - Caffeine) for key: {} in cache: {}", scopedKey, name);
            return wrapper;
        }

        // 2. Check L2 (Redis) - Distributed cache with consistency
        wrapper = l2Cache.get(scopedKey);
        if (wrapper != null) {
            log.info("Cache Hit (L2 - Redis) for key: {} in cache: {}. Backfilling L1.", scopedKey, name);
            // Backfill L1 for faster future access
            l1Cache.put(scopedKey, wrapper.get());
            return wrapper;
        }

        // 3. Cache Miss - Data not found in either cache level
        log.info("Cache MISS for key: {} in cache: {}. Will fetch from source.", scopedKey, name);
        return null;
    }

    @Override
    public <T> T get(Object key, Class<T> type) {
        Object scopedKey = tenantScopedKey(key);

        T value = l1Cache.get(scopedKey, type);
        if (value != null) {
            log.info("Cache Hit (L1 - Caffeine) for key: {} in cache: {}", scopedKey, name);
            return value;
        }

        value = l2Cache.get(scopedKey, type);
        if (value != null) {
            log.info("Cache Hit (L2 - Redis) for key: {} in cache: {}. Backfilling L1.", scopedKey, name);
            l1Cache.put(scopedKey, value);
            return value;
        }

        log.info("Cache MISS for key: {} in cache: {}. Will fetch from source.", scopedKey, name);
        return null;
    }

    @Override
    @SuppressWarnings("unchecked")
    public <T> T get(Object key, Callable<T> valueLoader) {
        Object scopedKey = tenantScopedKey(key);

        // Since we are using L1 -> L2 -> Source, we need to handle the loader correctly
        T value = l1Cache.get(scopedKey, (Class<T>) null); // Check L1 without loader
        if (value != null) {
            log.info("Cache Hit (L1 - Caffeine) for key: {} in cache: {}", scopedKey, name);
            return value;
        }

        // Try to get from L2, if not found, use valueLoader which usually fetches from DB
        try {
            // RedisCache.get(key, valueLoader) will execute valueLoader if miss in L2
            // But we want to log if it's an L2 hit vs a fresh fetch.
            
            // First check L2 without loader
            ValueWrapper l2Wrapper = l2Cache.get(scopedKey);
            if (l2Wrapper != null) {
                log.info("Cache Hit (L2 - Redis) for key: {} in cache: {}. Backfilling L1.", scopedKey, name);
                T l2Value = (T) l2Wrapper.get();
                l1Cache.put(scopedKey, l2Value);
                return l2Value;
            }

            log.info("Cache MISS (L1 & L2) for key: {} in cache: {}. Fetching fresh from source.", scopedKey, name);
            T freshValue = valueLoader.call();
            if (freshValue != null) {
                put(key, freshValue); // This puts in both L1 and L2
            }
            return freshValue;
        } catch (Exception e) {
            throw new ValueRetrievalException(scopedKey, valueLoader, e);
        }
    }

    /**
     * Stores a value in both cache levels and broadcasts invalidation.
     * 
     * @param key The cache key
     * @param value The value to cache
     * 
     * Flow:
     * 1. Store in L1 cache (immediate access for local instance)
     * 2. Store in L2 cache (shared state across instances)
     * 3. Publish invalidation message to other instances
     * 
     * This ensures all instances have consistent view of cached data.
     * The invalidation message forces other instances to clear their
     * local L1 cache, preventing stale data scenarios.
     */
    @Override
    public void put(Object key, Object value) {
        Object scopedKey = tenantScopedKey(key);

        log.info("Caching value for key: {} in cache: {}", scopedKey, name);
        l1Cache.put(scopedKey, value);
        l2Cache.put(scopedKey, value);
        publishEvent(new CacheMessage(name, scopedKey));
    }

    @Override
    public ValueWrapper putIfAbsent(Object key, Object value) {
        Object scopedKey = tenantScopedKey(key);

        ValueWrapper wrapper = l2Cache.putIfAbsent(scopedKey, value);
        if (wrapper == null) {
            log.debug("Caching value (putIfAbsent) for key: {} in cache: {}", scopedKey, name);
            l1Cache.put(scopedKey, value);
            publishEvent(new CacheMessage(name, scopedKey));
        }
        return wrapper;
    }

    @Override
    public void evict(Object key) {
        Object scopedKey = tenantScopedKey(key);

        log.debug("Evicting key: {} from cache: {}", scopedKey, name);
        l2Cache.evict(scopedKey);
        l1Cache.evict(scopedKey);
        publishEvent(new CacheMessage(name, scopedKey));
    }

    @Override
    public boolean evictIfPresent(Object key) {
        Object scopedKey = tenantScopedKey(key);

        log.debug("Evicting (if present) key: {} from cache: {}", scopedKey, name);
        boolean evicted = l2Cache.evictIfPresent(scopedKey);
        l1Cache.evict(scopedKey);
        publishEvent(new CacheMessage(name, scopedKey));
        return evicted;
    }

    @Override
    public void clear() {
        log.debug("Clearing cache: {}", name);
        l2Cache.clear();
        l1Cache.clear();
        publishEvent(new CacheMessage(name, null));
    }

    @Override
    public boolean invalidate() {
        log.debug("Invalidating cache: {}", name);
        boolean invalidated = l2Cache.invalidate();
        l1Cache.invalidate();
        publishEvent(new CacheMessage(name, null));
        return invalidated;
    }

    /**
     * Clears only the local L1 cache entry.
     * 
     * Called when receiving invalidation messages from other instances.
     * This prevents stale data in the local cache while preserving
     * the authoritative L2 cache state.
     * 
     * @param key The key to clear, or null to clear entire L1 cache
     */
    public void clearLocal(Object key) {
        if (key == null) {
            log.debug("Clearing local L1 cache: {}", name);
            l1Cache.clear();
        } else {
            log.debug("Evicting key: {} from local L1 cache: {}", key, name);
            l1Cache.evict(key);
        }
    }

    /**
     * Publishes cache synchronization message to Redis.
     * 
     * @param message The cache invalidation message
     * 
     * Purpose:
     * - Notifies other instances of cache changes
     * - Triggers L1 cache clearing on remote instances
     * - Maintains cache consistency across the cluster
     * 
     * This is the key mechanism for distributed cache invalidation.
     * When one instance updates data, all other instances immediately
     * invalidate their local copies to ensure data consistency.
     */
    private void publishEvent(CacheMessage message) {
        redisTemplate.convertAndSend(syncTopic, message);
    }

    private Object tenantScopedKey(Object key) {
        Long tenantId = TenantContext.getCurrentTenant();
        String tenantScope = tenantId != null ? tenantId.toString() : "global";
        return "tenant:" + tenantScope + "::" + key;
    }
}
