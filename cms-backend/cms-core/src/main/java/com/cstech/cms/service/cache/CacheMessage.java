package com.cstech.cms.service.cache;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;


// * Message DTO for cross-instance cache invalidation via Redis Pub/Sub.

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CacheMessage implements Serializable {
    private String cacheName;
    private Object key; // If null, clear the entire cache
}
