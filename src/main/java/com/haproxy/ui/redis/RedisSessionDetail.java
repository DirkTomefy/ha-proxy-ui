package com.haproxy.ui.redis;

public class RedisSessionDetail {
    private final String id;
    private final long ttlSeconds;
    private final String data;

    public RedisSessionDetail(String id, long ttlSeconds, String data) {
        this.id = id;
        this.ttlSeconds = ttlSeconds;
        this.data = data;
    }

    public String getId() {
        return id;
    }

    public long getTtlSeconds() {
        return ttlSeconds;
    }

    public String getData() {
        return data;
    }
}
