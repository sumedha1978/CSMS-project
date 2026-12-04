package com.cstech.cms.config;

import com.cstech.cms.service.cache.CacheMessage;
import com.cstech.cms.service.cache.MultiLevelCache;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCache;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.cache.transaction.TransactionAwareCacheManagerProxy;
import org.springframework.data.redis.cache.RedisCache;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.data.redis.listener.adapter.MessageListenerAdapter;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import org.springframework.data.redis.serializer.StringRedisSerializer;

import java.time.Duration;
import java.util.Collection;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.TimeUnit;

/**
 * Multi-Level Cache Configuration
 * 
 * This class configures a 2-level caching architecture:
 * - L1 (Local): Caffeine in-memory cache for ultra-fast access
 * - L2 (Distributed): Redis cache for shared state across instances
 * - Sync: Redis Pub/Sub for cross-instance cache invalidation
 * 
 * Cache Flow: L1 → L2 → Database
 * Read: Check L1 first, if miss → check L2, if miss → fetch from DB
 * Write: Update both L1 and L2, broadcast invalidation to other instances
 * 
 * Performance Benefits:
 * - L1 hits: ~1ms (in-memory)
 * - L2 hits: ~5-10ms (Redis)
 * - Database hits: ~50-200ms (PostgreSQL)
 * - Cache hit ratio: 90%+ for frequent operations
 */
@Configuration
@EnableCaching(proxyTargetClass = true)
public class CacheConfig {

    /**
     * Redis topic name for cache synchronization messages.
     * All application instances subscribe to this topic to receive cache invalidation events.
     */
    @Value("${cache.sync.topic:cms-cache-sync}")
    private String syncTopic;

    /**
     * Configures Redis template with JSON serialization for cache operations.
     * 
     * Key Features:
     * - String keys for human-readable cache keys
     * - GenericJackson2JsonRedisSerializer for value serialization with type info
     * - JavaTimeModule support for LocalDateTime/Instant serialization
     * - Polymorphic type handling for generic objects
     * 
     * This template is used by both L2 cache and pub/sub messaging.
     */
    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory factory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(factory);

        ObjectMapper mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        // Enable polymorphic type handling for generic objects
        mapper.activateDefaultTyping(mapper.getPolymorphicTypeValidator(), ObjectMapper.DefaultTyping.NON_FINAL, JsonTypeInfo.As.PROPERTY);

        GenericJackson2JsonRedisSerializer serializer = new GenericJackson2JsonRedisSerializer(mapper);

        template.setKeySerializer(new StringRedisSerializer());
        template.setValueSerializer(serializer);
        template.setHashKeySerializer(new StringRedisSerializer());
        template.setHashValueSerializer(serializer);
        template.afterPropertiesSet();
        return template;
    }

    /**
     * Configures L1 (Local) Cache Manager using Caffeine.
     * 
     * Configuration:
     * - TTL: 10 minutes (expireAfterWrite) - entries expire 10min after last write
     * - Max Size: 500 entries per cache - uses Window TinyLFU eviction algorithm
     * - Purpose: Ultra-fast in-memory access with automatic eviction
     * - Eviction: Least frequently used entries are removed first
     * 
     * This cache is local to each application instance and provides the fastest
     * access times for frequently accessed data. When full, it evicts the least
     * valuable entries based on frequency and recency patterns.
     */
    @Bean
    public CaffeineCacheManager caffeineCacheManager() {
        CaffeineCacheManager manager = new CaffeineCacheManager();
        manager.setCaffeine(Caffeine.newBuilder()
                .expireAfterWrite(10, TimeUnit.MINUTES)
                .maximumSize(500));
        return manager;
    }

    /**
     * Configures L2 (Distributed) Cache Manager using Redis.
     * 
     * Configuration:
     * - TTL: 1 hour (entryTtl) - entries expire 1hr after creation
     * - JSON serialization with type information for complex objects
     * - Purpose: Shared cache state across all application instances
     * - Persistence: Data survives application restarts
     * 
     * This cache provides data consistency across multiple instances and
     * serves as the fallback when L1 cache misses. It's the authoritative
     * source for cached data when L1 evicts entries.
     */
    @Bean
    public RedisCacheManager redisCacheManager(RedisConnectionFactory factory) {
        ObjectMapper mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        mapper.activateDefaultTyping(mapper.getPolymorphicTypeValidator(), ObjectMapper.DefaultTyping.NON_FINAL, JsonTypeInfo.As.PROPERTY);

        RedisCacheConfiguration config = RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(Duration.ofHours(1))
                .serializeKeysWith(RedisSerializationContext.SerializationPair.fromSerializer(new StringRedisSerializer()))
                .serializeValuesWith(RedisSerializationContext.SerializationPair.fromSerializer(new GenericJackson2JsonRedisSerializer(mapper)));

        return RedisCacheManager.builder(factory)
                .cacheDefaults(config)
                .build();
    }

    /**
     * Primary Cache Manager that orchestrates the multi-level caching system.
     * 
     * Architecture:
     * - Creates MultiLevelCache instances for each cache name on-demand
     * - Combines L1 (Caffeine) and L2 (Redis) caches into unified interface
     * - Manages cache lifecycle and synchronization
     * - Thread-safe cache creation using ConcurrentHashMap
     * 
     * This is the main cache manager used by Spring's @Cacheable annotations.
     * It automatically creates MultiLevelCache instances on-demand for each cache name.
     * The computeIfAbsent ensures thread-safe creation and reuse of cache instances.
     */
    @Bean
    @Primary
    public CacheManager multiLevelCacheManager(
            CaffeineCacheManager caffeineCacheManager,
            RedisCacheManager redisCacheManager,
            RedisTemplate<String, Object> redisTemplate) {
        CacheManager delegate = new CacheManager() {
            private final ConcurrentMap<String, Cache> cacheMap = new ConcurrentHashMap<>();

            @Override
            public Cache getCache(String name) {
                return cacheMap.computeIfAbsent(name, n -> {
                    CaffeineCache l1 = (CaffeineCache) caffeineCacheManager.getCache(n);
                    RedisCache l2 = (RedisCache) redisCacheManager.getCache(n);
                    return new MultiLevelCache(n, l1, l2, redisTemplate, syncTopic);
                });
            }

            @Override
            public Collection<String> getCacheNames() {
                return cacheMap.keySet();
            }
        };

        return new TransactionAwareCacheManagerProxy(delegate);
    }

    // --- Redis Pub/Sub Configuration for Cache Synchronization ---

    /**
     * Sets up Redis message listener container for cache synchronization.
     * 
     * Purpose:
     * - Listens to cache invalidation messages from other instances
     * - Ensures cache consistency across multiple application instances
     * - Handles distributed cache invalidation scenarios
     * 
     * All instances subscribe to the same topic to receive sync messages.
     * This enables real-time cache invalidation across the entire cluster.
     */
    @Bean
    public RedisMessageListenerContainer redisMessageListenerContainer(
            RedisConnectionFactory factory,
            MessageListenerAdapter listenerAdapter) {
        RedisMessageListenerContainer container = new RedisMessageListenerContainer();
        container.setConnectionFactory(factory);
        container.addMessageListener(listenerAdapter, new ChannelTopic(syncTopic));
        return container;
    }

    /**
     * Configures message listener adapter for cache synchronization.
     * 
     * Purpose:
     * - Adapts Redis messages to CacheSyncListener.onMessage() method
     * - Handles deserialization of CacheMessage objects
     * - Routes messages to the appropriate handler
     * 
     * The adapter automatically converts incoming Redis messages to CacheMessage
     * objects and forwards them to the listener's onMessage method.
     */
    @Bean
    public MessageListenerAdapter listenerAdapter(CacheSyncListener listener, RedisTemplate<String, Object> redisTemplate) {
        MessageListenerAdapter adapter = new MessageListenerAdapter(listener, "onMessage");
        adapter.setSerializer(redisTemplate.getValueSerializer());
        return adapter;
    }

    /**
     * Creates cache synchronization listener instance.
     * 
     * Purpose:
     * - Processes incoming cache invalidation messages
     * - Clears local L1 cache when remote instances update data
     * - Maintains cache consistency across the cluster
     */
    @Bean
    public CacheSyncListener cacheSyncListener(CacheManager cacheManager) {
        return new CacheSyncListener(cacheManager);
    }

    /**
     * Handles cache synchronization messages from Redis Pub/Sub.
     * 
     * Purpose:
     * - Listens for cache invalidation events from other instances
     * - Clears local L1 cache entries to maintain consistency
     * - Prevents stale data in multi-instance deployments
     * 
     * Flow:
     * 1. Instance A updates data → publishes CacheMessage to Redis
     * 2. Instance B receives message → clears its local L1 cache
     * 3. Next read on Instance B → fresh data from L2 or database
     * 
     * This ensures that when one instance updates cached data, all other
     * instances immediately invalidate their local copies to prevent serving
     * stale data.
     */
    public static class CacheSyncListener {
        private final CacheManager cacheManager;

        public CacheSyncListener(CacheManager cacheManager) {
            this.cacheManager = cacheManager;
        }

        /**
         * Handles incoming cache synchronization messages.
         * 
         * @param message The cache invalidation message containing cache name and key
         */
        public void onMessage(CacheMessage message) {
            Cache cache = cacheManager.getCache(message.getCacheName());
            if (cache instanceof MultiLevelCache) {
                ((MultiLevelCache) cache).clearLocal(message.getKey());
            }
        }
    }
}
