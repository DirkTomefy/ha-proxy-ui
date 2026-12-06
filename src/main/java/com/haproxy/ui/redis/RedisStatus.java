package com.haproxy.ui.redis;

public class RedisStatus {
    private final boolean connected;
    private final String host;
    private final int port;
    private final String version;
    private final int sessionCount;
    private final String error;

    public RedisStatus(boolean connected, String host, int port, String version, int sessionCount, String error) {
        this.connected = connected;
        this.host = host;
        this.port = port;
        this.version = version;
        this.sessionCount = sessionCount;
        this.error = error;
    }

    public boolean isConnected() {
        return connected;
    }

    public String getHost() {
        return host;
    }

    public int getPort() {
        return port;
    }

    public String getVersion() {
        return version;
    }

    public int getSessionCount() {
        return sessionCount;
    }

    public String getError() {
        return error;
    }
}
