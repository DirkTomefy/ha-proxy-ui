package com.haproxy.ui.config;

import java.io.IOException;
import java.time.Instant;

import org.springframework.stereotype.Service;

import com.haproxy.ui.config.core.ConfigFile;

@Service
public class ConfigService {
    private final ConfigFile file;

    public ConfigService(ConfigFile file) {
        this.file = file;
    }

    public String read() throws IOException {
        return file.readText();
    }

    public Instant lastModified() throws IOException {
        return file.lastModified();
    }

    public void write(String content) throws IOException {
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Le contenu de la configuration ne peut pas être vide");
        }
        file.backup();
        file.writeText(normalize(content));
    }

    private String normalize(String content) {
        String normalized = content.replace("\r\n", "\n");
        return normalized.endsWith("\n") ? normalized : normalized + "\n";
    }
}
