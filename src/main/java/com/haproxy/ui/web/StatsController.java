package com.haproxy.ui.web;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.haproxy.ui.socket.HaproxyRuntimeService;

@RestController
@RequestMapping("/api/haproxy")
public class StatsController {
    private final HaproxyRuntimeService runtime;

    public StatsController(HaproxyRuntimeService runtime) {
        this.runtime = runtime;
    }

    @GetMapping("/stats")
    public List<Map<String, String>> stats() throws IOException {
        return runtime.stats();
    }

    @PostMapping("/server/{backend}/{server}/{action}")
    public Map<String, String> toggleServer(@PathVariable String backend, @PathVariable String server,
            @PathVariable String action) throws IOException {
        return Map.of("result", runtime.setServerState(backend, server, parseEnable(action)));
    }

    private boolean parseEnable(String action) {
        if ("enable".equalsIgnoreCase(action)) {
            return true;
        }
        if ("disable".equalsIgnoreCase(action)) {
            return false;
        }
        throw new IllegalArgumentException("Action invalide : utilisez 'enable' ou 'disable'.");
    }
}
