package com.haproxy.ui.config.server;

import java.io.IOException;
import java.util.List;

import org.springframework.stereotype.Service;

import com.haproxy.ui.common.InputRules;
import com.haproxy.ui.config.core.ConfigFile;
import com.haproxy.ui.config.core.CookieSupport;
import com.haproxy.ui.config.core.SectionHeaders;
import com.haproxy.ui.config.core.SectionRange;

@Service
public class ServerService {
    private final ConfigFile file;

    public ServerService(ConfigFile file) {
        this.file = file;
    }

    public void add(String backend, String name, String address, Integer port, String options)
            throws IOException {
        InputRules.identifier(backend, "Nom de backend");
        InputRules.identifier(name, "Nom de serveur");
        InputRules.address(address);
        InputRules.port(port);
        String resolvedOptions = InputRules.options(options);

        List<String> lines = file.readLines();
        SectionRange range = requireBackend(lines, backend);
        if (indexOfServer(lines, range, name) != -1) {
            throw alreadyExists(name, backend);
        }
        if (CookieSupport.hasDirective(range.body(lines)) && !CookieSupport.hasOption(resolvedOptions)) {
            resolvedOptions = CookieSupport.addOption(resolvedOptions, name);
        }

        file.backup();
        lines.add(insertIndex(lines, range), format(name, address, port, resolvedOptions));
        file.writeLines(lines);
    }

    public boolean remove(String backend, String server) throws IOException {
        InputRules.identifier(backend, "Nom de backend");
        InputRules.identifier(server, "Nom de serveur");

        List<String> lines = file.readLines();
        SectionRange range = SectionRange.find(lines, backendHeader(backend)).orElse(null);
        int index = range == null ? -1 : indexOfServer(lines, range, server);
        if (index == -1) {
            return false;
        }

        file.backup();
        lines.remove(index);
        file.writeLines(lines);
        return true;
    }

    public void update(String backend, String currentName, String newName, String address, Integer port,
            String options) throws IOException {
        InputRules.identifier(backend, "Nom de backend");
        InputRules.identifier(currentName, "Nom de serveur");
        String targetName = InputRules.nameOrDefault(newName, currentName);
        InputRules.identifier(targetName, "Nouveau nom de serveur");
        InputRules.address(address);
        InputRules.port(port);
        String resolvedOptions = InputRules.options(options);

        List<String> lines = file.readLines();
        SectionRange range = requireBackend(lines, backend);
        if (!currentName.equals(targetName) && indexOfServer(lines, range, targetName) != -1) {
            throw alreadyExists(targetName, backend);
        }
        int index = indexOfServer(lines, range, currentName);
        if (index == -1) {
            throw new IllegalArgumentException(
                    "Serveur '" + currentName + "' introuvable dans le backend '" + backend + "'");
        }

        file.backup();
        lines.set(index, format(targetName, address, port, resolvedOptions));
        file.writeLines(lines);
    }

    private String backendHeader(String backend) {
        return SectionHeaders.header("backend", backend);
    }

    private SectionRange requireBackend(List<String> lines, String backend) {
        return SectionRange.require(lines, backendHeader(backend), "Backend introuvable : " + backend);
    }

    private int indexOfServer(List<String> lines, SectionRange range, String server) {
        String prefix = "server " + server + " ";
        for (int i = range.getStart() + 1; i < range.getEnd(); i++) {
            if (lines.get(i).trim().startsWith(prefix)) {
                return i;
            }
        }
        return -1;
    }

    private int insertIndex(List<String> lines, SectionRange range) {
        int insertIndex = range.getStart() + 1;
        for (int i = range.getStart() + 1; i < range.getEnd(); i++) {
            if (!lines.get(i).trim().isEmpty()) {
                insertIndex = i + 1;
            }
        }
        return insertIndex;
    }

    private String format(String name, String address, Integer port, String options) {
        return String.format("    server %s %s:%d %s", name, address, port, options);
    }

    private IllegalArgumentException alreadyExists(String server, String backend) {
        return new IllegalArgumentException(
                "Le serveur '" + server + "' existe déjà dans le backend '" + backend + "'");
    }
}
