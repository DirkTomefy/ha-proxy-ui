package com.haproxy.ui.web.dto;

import java.util.List;

public class AddSectionRequest {
    private String type;
    private String name;
    private List<String> directives;

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public List<String> getDirectives() {
        return directives;
    }

    public void setDirectives(List<String> directives) {
        this.directives = directives;
    }
}
