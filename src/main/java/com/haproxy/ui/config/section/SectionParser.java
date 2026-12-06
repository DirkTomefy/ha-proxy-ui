package com.haproxy.ui.config.section;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

import com.haproxy.ui.config.core.SectionHeaders;

@Component
public class SectionParser {

    public List<SectionInfo> parse(List<String> lines) {
        List<SectionInfo> sections = new ArrayList<>();
        SectionBuilder current = null;
        for (String line : lines) {
            String trimmed = line.trim();
            if (isIgnorable(trimmed)) {
                continue;
            }
            if (SectionHeaders.isHeader(trimmed)) {
                flush(sections, current);
                current = SectionBuilder.fromHeader(trimmed);
            } else if (current != null) {
                current.accept(trimmed);
            }
        }
        flush(sections, current);
        return sections;
    }

    private boolean isIgnorable(String trimmed) {
        return trimmed.isEmpty() || trimmed.startsWith("#");
    }

    private void flush(List<SectionInfo> sections, SectionBuilder builder) {
        if (builder != null) {
            sections.add(builder.build());
        }
    }

    private static final class SectionBuilder {
        private final String type;
        private final String name;
        private final List<String> directives = new ArrayList<>();
        private final List<SectionInfo.ServerInfo> servers = new ArrayList<>();

        private SectionBuilder(String type, String name) {
            this.type = type;
            this.name = name;
        }

        static SectionBuilder fromHeader(String trimmed) {
            String[] parts = trimmed.split("\\s+");
            if (parts.length >= 2 && SectionHeaders.isNamed(parts[0])) {
                return new SectionBuilder(parts[0], parts[1]);
            }
            return null;
        }

        void accept(String trimmed) {
            if (trimmed.startsWith("server ")) {
                servers.add(toServer(trimmed));
            } else {
                directives.add(trimmed);
            }
        }

        SectionInfo build() {
            return new SectionInfo(type, name, directives, servers);
        }

        private SectionInfo.ServerInfo toServer(String trimmed) {
            String[] parts = trimmed.split("\\s+", 4);
            return new SectionInfo.ServerInfo(
                    part(parts, 1), part(parts, 2), part(parts, 3), trimmed);
        }

        private String part(String[] parts, int index) {
            return parts.length > index ? parts[index] : "";
        }
    }
}
