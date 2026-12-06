package com.haproxy.ui.config.section;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.haproxy.ui.common.InputRules;
import com.haproxy.ui.config.core.ConfigFile;
import com.haproxy.ui.config.core.CookieSupport;
import com.haproxy.ui.config.core.SectionHeaders;
import com.haproxy.ui.config.core.SectionRange;

@Service
public class SectionService {
    private static final String INDENT = "    ";

    private final ConfigFile file;
    private final SectionParser parser;

    public SectionService(ConfigFile file, SectionParser parser) {
        this.file = file;
        this.parser = parser;
    }

    public List<SectionInfo> list() throws IOException {
        return parser.parse(file.readLines());
    }

    public void append(String type, String name, List<String> directives) throws IOException {
        InputRules.sectionType(type);
        InputRules.identifier(name, "Nom de section");
        InputRules.directives(directives);

        String header = SectionHeaders.header(type, name);
        rejectExisting(file.readLines(), header, type, name);

        file.backup();
        file.appendText(renderBlock(header, directives));
    }

    public boolean remove(String type, String name) throws IOException {
        InputRules.sectionType(type);
        InputRules.identifier(name, "Nom de section");

        List<String> lines = file.readLines();
        SectionRange range = SectionRange.find(lines, SectionHeaders.header(type, name)).orElse(null);
        if (range == null) {
            return false;
        }

        file.backup();
        lines.subList(startIncludingBlankBefore(lines, range), range.getEnd()).clear();
        file.writeLines(lines);
        return true;
    }

    public void update(String type, String currentName, String newName, List<String> directives)
            throws IOException {
        InputRules.sectionType(type);
        InputRules.identifier(currentName, "Nom de section");
        String targetName = InputRules.nameOrDefault(newName, currentName);
        InputRules.identifier(targetName, "Nouveau nom de section");
        InputRules.directives(directives);

        List<String> lines = file.readLines();
        if (!currentName.equals(targetName)) {
            rejectExisting(lines, SectionHeaders.header(type, targetName), type, targetName);
        }
        String currentHeader = SectionHeaders.header(type, currentName);
        SectionRange range = SectionRange.require(lines, currentHeader, "Section introuvable : " + currentHeader);
        List<String> replacement = buildReplacement(lines, range, type, targetName, directives);

        file.backup();
        lines.subList(range.getStart(), range.getEnd()).clear();
        lines.addAll(range.getStart(), replacement);
        if (type.equals("backend") && !currentName.equals(targetName)) {
            renameDefaultBackend(lines, currentName, targetName);
        }
        file.writeLines(lines);
    }

    private void rejectExisting(List<String> lines, String header, String type, String name) {
        if (SectionRange.find(lines, header).isPresent()) {
            throw new IllegalArgumentException("La section " + type + " '" + name + "' existe déjà");
        }
    }

    private String renderBlock(String header, List<String> directives) {
        StringBuilder block = new StringBuilder("\n" + header + "\n");
        for (String directive : directives) {
            block.append(INDENT).append(directive.trim()).append("\n");
        }
        return block.toString();
    }

    private int startIncludingBlankBefore(List<String> lines, SectionRange range) {
        boolean blankBefore = range.getStart() > 0 && lines.get(range.getStart() - 1).isBlank();
        return blankBefore ? range.getStart() - 1 : range.getStart();
    }

    private List<String> buildReplacement(List<String> lines, SectionRange range, String type,
            String targetName, List<String> directives) {
        List<String> replacement = new ArrayList<>();
        replacement.add(SectionHeaders.header(type, targetName));
        directives.forEach(directive -> replacement.add(INDENT + directive.trim()));
        if (type.equals("backend")) {
            replacement.addAll(preservedServers(range.body(lines), directives));
        }
        if (range.endsWithBlankLine(lines)) {
            replacement.add("");
        }
        return replacement;
    }

    private List<String> preservedServers(List<String> body, List<String> directives) {
        boolean hadCookie = CookieSupport.hasDirective(body);
        boolean hasCookie = CookieSupport.hasDirective(directives);
        return body.stream()
                .map(String::trim)
                .filter(line -> line.startsWith("server "))
                .map(line -> INDENT + CookieSupport.syncServerLine(line, hadCookie, hasCookie))
                .toList();
    }

    private void renameDefaultBackend(List<String> lines, String currentName, String targetName) {
        String reference = "default_backend " + currentName;
        for (int i = 0; i < lines.size(); i++) {
            if (lines.get(i).trim().equals(reference)) {
                lines.set(i, INDENT + "default_backend " + targetName);
            }
        }
    }
}
