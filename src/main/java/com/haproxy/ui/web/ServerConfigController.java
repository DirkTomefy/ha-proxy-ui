package com.haproxy.ui.web;

import java.io.IOException;
import java.util.Map;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.haproxy.ui.config.server.ServerService;
import com.haproxy.ui.web.dto.AddServerRequest;
import com.haproxy.ui.web.dto.UpdateServerRequest;

@RestController
@RequestMapping("/api/haproxy/config/server")
public class ServerConfigController {
    private final ServerService servers;

    public ServerConfigController(ServerService servers) {
        this.servers = servers;
    }

    @PostMapping
    public Map<String, String> add(@RequestBody AddServerRequest payload) throws IOException {
        servers.add(payload.getBackend(), payload.getName(), payload.getAddress(), payload.getPort(), payload.getOptions());
        return Map.of("message", "Serveur ajouté dans haproxy.cfg");
    }

    @PutMapping("/{backend}/{server}")
    public Map<String, String> update(@PathVariable String backend, @PathVariable String server,
            @RequestBody UpdateServerRequest payload) throws IOException {
        servers.update(backend, server, payload.getName(), payload.getAddress(), payload.getPort(), payload.getOptions());
        return Map.of("message", "Serveur mis à jour dans haproxy.cfg");
    }

    @DeleteMapping("/{backend}/{server}")
    public Map<String, Boolean> remove(@PathVariable String backend, @PathVariable String server)
            throws IOException {
        return Map.of("removed", servers.remove(backend, server));
    }
}
