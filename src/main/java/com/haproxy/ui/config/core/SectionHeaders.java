package com.haproxy.ui.config.core;

import java.util.Set;

public final class SectionHeaders {
    private static final Set<String> UNNAMED = Set.of("global", "defaults");
    private static final Set<String> NAMED = Set.of("frontend", "backend", "listen");

    private SectionHeaders() {
    }

    public static boolean isHeader(String trimmed) {
        String[] parts = trimmed.split("\\s+", 2);
        return UNNAMED.contains(parts[0]) || (NAMED.contains(parts[0]) && parts.length > 1);
    }

    public static boolean isNamed(String keyword) {
        return NAMED.contains(keyword);
    }

    public static String header(String type, String name) {
        return type + " " + name;
    }
}
