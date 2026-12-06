package com.haproxy.ui.common;

import java.util.List;
import java.util.Set;

public final class InputRules {
    private static final String SAFE_NAME_REGEX = "^[a-zA-Z0-9_.-]+$";
    private static final String SAFE_ADDRESS_REGEX = "^[a-zA-Z0-9.:-]+$";
    private static final String DEFAULT_OPTIONS = "check";
    private static final Set<String> EDITABLE_TYPES = Set.of("frontend", "backend");

    private InputRules() {
    }

    public static boolean isSafeName(String value) {
        return value != null && value.matches(SAFE_NAME_REGEX);
    }

    public static void identifier(String value, String field) {
        if (!isSafeName(value)) {
            throw new IllegalArgumentException(field + " invalide");
        }
    }

    public static void singleLine(String value, String field) {
        if (value != null && (value.contains("\n") || value.contains("\r"))) {
            throw new IllegalArgumentException(field + " ne doit pas contenir de retour à la ligne");
        }
    }

    public static void address(String value) {
        if (value == null || !value.matches(SAFE_ADDRESS_REGEX)) {
            throw new IllegalArgumentException("Adresse invalide");
        }
    }

    public static void port(Integer value) {
        if (value == null || value < 1 || value > 65535) {
            throw new IllegalArgumentException("Port invalide (doit être entre 1 et 65535)");
        }
    }

    public static void sectionType(String type) {
        if (type == null || !EDITABLE_TYPES.contains(type)) {
            throw new IllegalArgumentException("Le type doit être 'frontend' ou 'backend'");
        }
    }

    public static void directives(List<String> directives) {
        if (directives == null || directives.isEmpty()) {
            throw new IllegalArgumentException("Au moins une directive est requise");
        }
        for (String directive : directives) {
            if (directive == null || directive.isBlank()) {
                throw new IllegalArgumentException("Directive vide non autorisée");
            }
            singleLine(directive, "Directive");
        }
    }

    public static String options(String options) {
        String resolved = (options == null || options.isBlank()) ? DEFAULT_OPTIONS : options.trim();
        singleLine(resolved, "Options");
        return resolved;
    }

    public static String nameOrDefault(String candidate, String fallback) {
        return (candidate == null || candidate.isBlank()) ? fallback : candidate.trim();
    }
}
