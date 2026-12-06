package com.haproxy.ui.config.core;

import java.util.List;
import java.util.regex.Pattern;

public final class CookieSupport {
    private static final Pattern COOKIE_OPTION = Pattern.compile(".*\\bcookie\\s+\\S+.*");
    private static final Pattern COOKIE_OPTION_TEXT = Pattern.compile("\\s+cookie\\s+\\S+");

    private CookieSupport() {
    }

    public static boolean hasDirective(List<String> lines) {
        return lines.stream().anyMatch(line -> line.trim().startsWith("cookie "));
    }

    public static boolean hasOption(String text) {
        return COOKIE_OPTION.matcher(text).matches();
    }

    public static String addOption(String text, String serverName) {
        return text + " cookie " + serverName;
    }

    public static String syncServerLine(String trimmedLine, boolean hadCookie, boolean hasCookie) {
        if (hasCookie && !hasOption(trimmedLine)) {
            String[] parts = trimmedLine.split("\\s+");
            return parts.length >= 2 ? addOption(trimmedLine, parts[1]) : trimmedLine;
        }
        if (!hasCookie && hadCookie) {
            return COOKIE_OPTION_TEXT.matcher(trimmedLine).replaceAll("").trim();
        }
        return trimmedLine;
    }
}
