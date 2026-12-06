package com.haproxy.ui.web;

import java.io.IOException;
import java.util.Map;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.haproxy.ui.redis.RedisException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleIllegalArgument(IllegalArgumentException ex) {
        return error(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleUnreadableBody(HttpMessageNotReadableException ex) {
        return error(HttpStatus.BAD_REQUEST, "Corps de requête JSON invalide.");
    }

    @ExceptionHandler(RedisException.class)
    public ResponseEntity<Map<String, String>> handleRedis(RedisException ex) {
        return error(HttpStatus.BAD_GATEWAY, "Erreur Redis : " + ex.getMessage());
    }

    @ExceptionHandler(IOException.class)
    public ResponseEntity<Map<String, String>> handleIOException(IOException ex, HttpServletRequest request) {
        String source = request.getRequestURI().startsWith("/api/redis") ? "Redis" : "HAProxy";
        return error(HttpStatus.INTERNAL_SERVER_ERROR, "Erreur d'accès " + source + " : " + ex.getMessage());
    }

    private ResponseEntity<Map<String, String>> error(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(Map.of("error", message));
    }
}
