package com.haproxy.ui.config.core;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.file.StandardOpenOption;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

import com.haproxy.ui.HaproxyProperties;

@Component
public class ConfigFile {
    private final Path path;
    private final Path backupDir;

    public ConfigFile(HaproxyProperties properties) {
        this.path = Path.of(properties.getConfig().getPath());
        this.backupDir = Path.of(properties.getBackup().getDir());
    }

    public String readText() throws IOException {
        return Files.readString(path);
    }

    public List<String> readLines() throws IOException {
        return new ArrayList<>(Files.readAllLines(path));
    }

    public void writeText(String content) throws IOException {
        Files.writeString(path, content);
    }

    public void writeLines(List<String> lines) throws IOException {
        Files.write(path, lines);
    }

    public void appendText(String content) throws IOException {
        Files.writeString(path, content, StandardOpenOption.APPEND);
    }

    public Instant lastModified() throws IOException {
        return Files.getLastModifiedTime(path).toInstant();
    }

    public void backup() throws IOException {
        Files.createDirectories(backupDir);
        Path target = backupDir.resolve(path.getFileName() + ".bak");
        Files.copy(path, target, StandardCopyOption.REPLACE_EXISTING);
    }
}
