package com.haproxy.ui.redis;

public class RedisSessionInfo {
    private final String id;
    private final long ttlSeconds;
    private final long sizeBytes;

    public RedisSessionInfo(String id, long ttlSeconds, long sizeBytes) {
        this.id = id;
        this.ttlSeconds = ttlSeconds;
        this.sizeBytes = sizeBytes;
    }

    public String getId() {
        return id;
    }

    public long getTtlSeconds() {
        return ttlSeconds;
    }

    public long getSizeBytes() {
        return sizeBytes;
    }
}
