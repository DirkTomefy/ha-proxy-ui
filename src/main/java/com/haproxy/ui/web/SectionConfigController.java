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

import com.haproxy.ui.config.section.SectionService;
import com.haproxy.ui.web.dto.AddSectionRequest;
import com.haproxy.ui.web.dto.UpdateSectionRequest;

@RestController
@RequestMapping("/api/haproxy/config/section")
public class SectionConfigController {
    private final SectionService sections;

    public SectionConfigController(SectionService sections) {
        this.sections = sections;
    }

    @PostMapping
    public Map<String, String> add(@RequestBody AddSectionRequest payload) throws IOException {
        sections.append(payload.getType(), payload.getName(), payload.getDirectives());
        return Map.of("message", "Section ajoutée dans haproxy.cfg");
    }

    @PutMapping("/{type}/{name}")
    public Map<String, String> update(@PathVariable String type, @PathVariable String name,
            @RequestBody UpdateSectionRequest payload) throws IOException {
        sections.update(type, name, payload.getName(), payload.getDirectives());
        return Map.of("message", "Section mise à jour dans haproxy.cfg");
    }

    @DeleteMapping("/{type}/{name}")
    public Map<String, Boolean> remove(@PathVariable String type, @PathVariable String name) throws IOException {
        return Map.of("removed", sections.remove(type, name));
    }
}
