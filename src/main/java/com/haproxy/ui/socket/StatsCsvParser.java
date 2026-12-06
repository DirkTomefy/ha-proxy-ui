package com.haproxy.ui.socket;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public final class StatsCsvParser {

    private StatsCsvParser() {
    }

    public static List<Map<String, String>> parse(String rawCsv) {
        List<Map<String, String>> stats = new ArrayList<>();
        if (rawCsv.isBlank()) {
            return stats;
        }
        String[] lines = rawCsv.split("\r?\n");
        String[] headers = lines[0].replaceFirst("^#\\s*", "").split(",");
        for (int i = 1; i < lines.length; i++) {
            if (!lines[i].isBlank()) {
                stats.add(toRow(headers, lines[i].split(",", -1)));
            }
        }
        return stats;
    }

    private static Map<String, String> toRow(String[] headers, String[] values) {
        Map<String, String> row = new LinkedHashMap<>();
        for (int i = 0; i < Math.min(headers.length, values.length); i++) {
            if (!headers[i].isEmpty()) {
                row.put(headers[i], values[i]);
            }
        }
        return row;
    }
}
