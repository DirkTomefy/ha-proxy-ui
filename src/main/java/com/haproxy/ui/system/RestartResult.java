package com.haproxy.ui.system;

public class RestartResult {
    private final boolean success;
    private final String message;
    private final String details;

    public RestartResult(boolean success, String message, String details) {
        this.success = success;
        this.message = message;
        this.details = details;
    }

    public boolean isSuccess() {
        return success;
    }

    public String getMessage() {
        return message;
    }

    public String getDetails() {
        return details;
    }
}
