package com.haproxy.ui.redis;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;

import com.haproxy.ui.common.InputRules;

@Service
public class RedisSessionService {
    private static final String SCAN_BATCH = "100";
    private static final String VERSION_KEY = "redis_version:";

    private final RedisClient client;
    private final RedisProperties properties;

    public RedisSessionService(RedisClient client, RedisProperties properties) {
        this.client = client;
        this.properties = properties;
    }

    public RedisStatus status() {
        try {
            client.execute("PING");
            return new RedisStatus(true, properties.getHost(), properties.getPort(), version(), scanKeys().size(), null);
        } catch (IOException | RedisException e) {
            return new RedisStatus(false, properties.getHost(), properties.getPort(), null, 0, e.getMessage());
        }
    }

    public List<RedisSessionInfo> list() throws IOException {
        List<RedisSessionInfo> sessions = new ArrayList<>();
        for (String key : scanKeys()) {
            sessions.add(new RedisSessionInfo(idOf(key), ttl(key), (Long) client.execute("STRLEN", key)));
        }
        sessions.sort(Comparator.comparing(RedisSessionInfo::getId));
        return sessions;
    }

    public RedisSessionDetail get(String id) throws IOException {
        String key = keyOf(id);
        String data = (String) client.execute("GET", key);
        if (data == null) {
            throw new IllegalArgumentException("Session introuvable : " + id);
        }
        return new RedisSessionDetail(id, ttl(key), data);
    }

    public boolean delete(String id) throws IOException {
        return (Long) client.execute("DEL", keyOf(id)) > 0;
    }

    public int deleteAll() throws IOException {
        int deleted = 0;
        for (String key : scanKeys()) {
            deleted += ((Long) client.execute("DEL", key)).intValue();
        }
        return deleted;
    }

    private String version() throws IOException {
        for (String line : ((String) client.execute("INFO", "server")).split("\r?\n")) {
            if (line.startsWith(VERSION_KEY)) {
                return line.substring(VERSION_KEY.length());
            }
        }
        return null;
    }

    private long ttl(String key) throws IOException {
        return (Long) client.execute("TTL", key);
    }

    private String keyOf(String id) {
        if (!InputRules.isSafeName(id)) {
            throw new IllegalArgumentException("Identifiant de session invalide");
        }
        return properties.getSessionPrefix() + id;
    }

    private String idOf(String key) {
        return key.substring(properties.getSessionPrefix().length());
    }

    @SuppressWarnings("unchecked")
    private List<String> scanKeys() throws IOException {
        List<String> keys = new ArrayList<>();
        String cursor = "0";
        do {
            List<Object> reply = (List<Object>) client.execute(
                    "SCAN", cursor, "MATCH", properties.getSessionPrefix() + "*", "COUNT", SCAN_BATCH);
            cursor = (String) reply.get(0);
            keys.addAll((List<String>) (List<?>) reply.get(1));
        } while (!"0".equals(cursor) && keys.size() < properties.getMaxKeys());
        return keys.size() > properties.getMaxKeys() ? keys.subList(0, properties.getMaxKeys()) : keys;
    }
}
