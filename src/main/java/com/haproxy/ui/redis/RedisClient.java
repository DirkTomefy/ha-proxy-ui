package com.haproxy.ui.redis;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

@Component
public class RedisClient {
    private final RedisProperties properties;

    public RedisClient(RedisProperties properties) {
        this.properties = properties;
    }

    public Object execute(String... arguments) throws IOException {
        try (Socket socket = open()) {
            write(socket.getOutputStream(), arguments);
            return readReply(new BufferedInputStream(socket.getInputStream()));
        }
    }

    private Socket open() throws IOException {
        Socket socket = new Socket();
        socket.connect(new InetSocketAddress(properties.getHost(), properties.getPort()), properties.getTimeoutMs());
        socket.setSoTimeout(properties.getTimeoutMs());
        return socket;
    }

    private void write(OutputStream out, String[] arguments) throws IOException {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        buffer.write(("*" + arguments.length + "\r\n").getBytes(StandardCharsets.UTF_8));
        for (String argument : arguments) {
            byte[] bytes = argument.getBytes(StandardCharsets.UTF_8);
            buffer.write(("$" + bytes.length + "\r\n").getBytes(StandardCharsets.UTF_8));
            buffer.write(bytes);
            buffer.write("\r\n".getBytes(StandardCharsets.UTF_8));
        }
        out.write(buffer.toByteArray());
        out.flush();
    }

    private Object readReply(InputStream in) throws IOException {
        String line = readLine(in);
        String body = line.substring(1);
        return switch (line.charAt(0)) {
            case '+' -> body;
            case '-' -> throw new RedisException(body);
            case ':' -> Long.parseLong(body);
            case '$' -> readBulk(in, Integer.parseInt(body));
            case '*' -> readArray(in, Integer.parseInt(body));
            default -> throw new RedisException("Réponse Redis inconnue : " + line);
        };
    }

    private String readLine(InputStream in) throws IOException {
        ByteArrayOutputStream line = new ByteArrayOutputStream();
        int current;
        while ((current = in.read()) != -1) {
            if (current == '\n') {
                return line.toString(StandardCharsets.UTF_8).stripTrailing();
            }
            line.write(current);
        }
        throw new IOException("Connexion Redis interrompue");
    }

    private String readBulk(InputStream in, int length) throws IOException {
        if (length < 0) {
            return null;
        }
        byte[] data = in.readNBytes(length + 2);
        if (data.length < length + 2) {
            throw new IOException("Lecture Redis incomplète");
        }
        return new String(data, 0, length, StandardCharsets.UTF_8);
    }

    private List<Object> readArray(InputStream in, int count) throws IOException {
        if (count < 0) {
            return null;
        }
        List<Object> items = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            items.add(readReply(in));
        }
        return items;
    }
}
