package com.haproxy.ui.config.section;

import java.util.List;

public class SectionInfo {
    private final String type;
    private final String name;
    private final List<String> directives;
    private final List<ServerInfo> servers;

    public SectionInfo(String type, String name, List<String> directives, List<ServerInfo> servers) {
        this.type = type;
        this.name = name;
        this.directives = directives;
        this.servers = servers;
    }

    public String getType() {
        return type;
    }

    public String getName() {
        return name;
    }

    public List<String> getDirectives() {
        return directives;
    }

    public List<ServerInfo> getServers() {
        return servers;
    }

    public static class ServerInfo {
        private final String name;
        private final String address;
        private final String options;
        private final String raw;

        public ServerInfo(String name, String address, String options, String raw) {
            this.name = name;
            this.address = address;
            this.options = options;
            this.raw = raw;
        }

        public String getName() {
            return name;
        }

        public String getAddress() {
            return address;
        }

        public String getOptions() {
            return options;
        }

        public String getRaw() {
            return raw;
        }
    }
}
