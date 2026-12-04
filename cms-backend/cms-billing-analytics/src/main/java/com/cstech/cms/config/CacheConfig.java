package com.cstech.cms.config;

import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableCaching
public class CacheConfig {

    @Bean
    public CacheManager cacheManager() {
        return new ConcurrentMapCacheManager(
                "pricing_tariff_plans",
                "pricing_tariff_assignments",
                "pricing_time_slots",
                "pricing_surge_rules",
                "pricing_campaigns",
                "tariffs"
        );
    }
}
