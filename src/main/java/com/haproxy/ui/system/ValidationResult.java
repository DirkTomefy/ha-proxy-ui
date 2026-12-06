package com.haproxy.ui.system;

public class ValidationResult {
    private final boolean valid;
    private final String output;

    public ValidationResult(boolean valid, String output) {
        this.valid = valid;
        this.output = output;
    }

    public boolean isValid() {
        return valid;
    }

    public String getOutput() {
        return output;
    }
}
