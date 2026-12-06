package com.haproxy.ui.system;

import java.io.IOException;
import java.time.Instant;
import java.util.OptionalLong;

import org.springframework.stereotype.Service;

import com.haproxy.ui.config.ConfigService;
import com.haproxy.ui.socket.HaproxyRuntimeService;

@Service
public class ConfigStatusService {
    private static final long TOLERANCE_SECONDS = 1;

    private final HaproxyRuntimeService runtime;
    private final ConfigService config;

    public ConfigStatusService(HaproxyRuntimeService runtime, ConfigService config) {
        this.runtime = runtime;
        this.config = config;
    }

    public boolean hasPendingChanges() {
        try {
            OptionalLong uptime = runtime.uptimeSeconds();
            return uptime.isPresent() && modifiedAfterStart(uptime.getAsLong());
        } catch (IOException e) {
            return false;
        }
    }

    private boolean modifiedAfterStart(long uptimeSeconds) throws IOException {
        Instant start = Instant.now().minusSeconds(uptimeSeconds);
        return config.lastModified().isAfter(start.plusSeconds(TOLERANCE_SECONDS));
    }
}
