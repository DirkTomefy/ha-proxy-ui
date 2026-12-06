package com.haproxy.ui.socket;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.OptionalLong;

import org.springframework.stereotype.Service;

import com.haproxy.ui.common.InputRules;

@Service
public class HaproxyRuntimeService {
    private static final String UPTIME_KEY = "Uptime_sec:";

    private final HaproxySocketClient client;

    public HaproxyRuntimeService(HaproxySocketClient client) {
        this.client = client;
    }

    public List<Map<String, String>> stats() throws IOException {
        return StatsCsvParser.parse(client.send("show stat"));
    }

    public String setServerState(String backend, String server, boolean enable) throws IOException {
        if (!InputRules.isSafeName(backend) || !InputRules.isSafeName(server)) {
            throw new IllegalArgumentException("Nom de backend ou serveur invalide");
        }
        String action = enable ? "enable" : "disable";
        return client.send(String.format("%s server %s/%s", action, backend, server));
    }

    public OptionalLong uptimeSeconds() throws IOException {
        for (String line : client.send("show info").split("\r?\n")) {
            if (line.startsWith(UPTIME_KEY)) {
                return parseLong(line.substring(UPTIME_KEY.length()).trim());
            }
        }
        return OptionalLong.empty();
    }

    private OptionalLong parseLong(String value) {
        try {
            return OptionalLong.of(Long.parseLong(value));
        } catch (NumberFormatException e) {
            return OptionalLong.empty();
        }
    }
}
