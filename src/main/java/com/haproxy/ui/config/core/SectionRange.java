package com.haproxy.ui.config.core;

import java.util.List;
import java.util.Optional;

public class SectionRange {
    private final int start;
    private final int end;

    public SectionRange(int start, int end) {
        this.start = start;
        this.end = end;
    }

    public int getStart() {
        return start;
    }

    public int getEnd() {
        return end;
    }

    public static Optional<SectionRange> find(List<String> lines, String header) {
        int start = indexOfHeader(lines, header);
        if (start == -1) {
            return Optional.empty();
        }
        return Optional.of(new SectionRange(start, endAfter(lines, start)));
    }

    public static SectionRange require(List<String> lines, String header, String errorMessage) {
        return find(lines, header).orElseThrow(() -> new IllegalArgumentException(errorMessage));
    }

    public List<String> body(List<String> lines) {
        return lines.subList(start + 1, end);
    }

    public boolean endsWithBlankLine(List<String> lines) {
        return end > start + 1 && lines.get(end - 1).isBlank();
    }

    private static int indexOfHeader(List<String> lines, String header) {
        for (int i = 0; i < lines.size(); i++) {
            if (lines.get(i).trim().equals(header)) {
                return i;
            }
        }
        return -1;
    }

    private static int endAfter(List<String> lines, int start) {
        for (int i = start + 1; i < lines.size(); i++) {
            if (SectionHeaders.isHeader(lines.get(i).trim())) {
                return i;
            }
        }
        return lines.size();
    }
}
