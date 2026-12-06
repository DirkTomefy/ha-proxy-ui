package com.haproxy.ui.web;

import java.io.IOException;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.haproxy.ui.system.ConfigStatusService;
import com.haproxy.ui.system.HaproxyProcessService;
import com.haproxy.ui.system.RestartResult;
import com.haproxy.ui.web.dto.RestartRequest;

@RestController
@RequestMapping("/api/haproxy")
public class SystemController {
    private final ConfigStatusService status;
    private final HaproxyProcessService process;

    public SystemController(ConfigStatusService status, HaproxyProcessService process) {
        this.status = status;
        this.process = process;
    }

    @GetMapping("/status")
    public Map<String, Boolean> status() {
        return Map.of("pendingChanges", status.hasPendingChanges());
    }

    @PostMapping("/restart")
    public RestartResult restart(@RequestBody RestartRequest payload) throws IOException, InterruptedException {
        String password = payload.getPassword();
        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException("Mot de passe sudo requis.");
        }
        return process.restart(password);
    }
}
