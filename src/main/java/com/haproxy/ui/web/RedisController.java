package com.haproxy.ui.web;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.haproxy.ui.redis.RedisSessionDetail;
import com.haproxy.ui.redis.RedisSessionInfo;
import com.haproxy.ui.redis.RedisSessionService;
import com.haproxy.ui.redis.RedisStatus;

@RestController
@RequestMapping("/api/redis")
public class RedisController {
    private final RedisSessionService sessions;

    public RedisController(RedisSessionService sessions) {
        this.sessions = sessions;
    }

    @GetMapping("/status")
    public RedisStatus status() {
        return sessions.status();
    }

    @GetMapping("/sessions")
    public List<RedisSessionInfo> list() throws IOException {
        return sessions.list();
    }

    @GetMapping("/sessions/{id}")
    public RedisSessionDetail get(@PathVariable String id) throws IOException {
        return sessions.get(id);
    }

    @DeleteMapping("/sessions/{id}")
    public Map<String, Boolean> delete(@PathVariable String id) throws IOException {
        return Map.of("removed", sessions.delete(id));
    }

    @DeleteMapping("/sessions")
    public Map<String, Integer> deleteAll() throws IOException {
        return Map.of("removed", sessions.deleteAll());
    }
}
