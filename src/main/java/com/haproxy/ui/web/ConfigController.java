package com.haproxy.ui.web;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.haproxy.ui.config.ConfigService;
import com.haproxy.ui.config.section.SectionInfo;
import com.haproxy.ui.config.section.SectionService;
import com.haproxy.ui.system.HaproxyProcessService;
import com.haproxy.ui.system.ValidationResult;
import com.haproxy.ui.web.dto.UpdateRawConfigRequest;

@RestController
@RequestMapping("/api/haproxy/config")
public class ConfigController {
    private final ConfigService config;
    private final SectionService sections;
    private final HaproxyProcessService process;

    public ConfigController(ConfigService config, SectionService sections, HaproxyProcessService process) {
        this.config = config;
        this.sections = sections;
        this.process = process;
    }

    @GetMapping
    public Map<String, String> read() throws IOException {
        return Map.of("content", config.read());
    }

    @PutMapping
    public Map<String, String> write(@RequestBody UpdateRawConfigRequest payload) throws IOException {
        config.write(payload.getContent());
        return Map.of("message", "Configuration enregistrée dans haproxy.cfg");
    }

    @GetMapping("/sections")
    public List<SectionInfo> listSections() throws IOException {
        return sections.list();
    }

    @GetMapping("/validate")
    public ValidationResult validate() throws IOException, InterruptedException {
        return process.validateConfig();
    }
}
