package com.haproxy.ui.socket;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.net.StandardProtocolFamily;
import java.net.UnixDomainSocketAddress;
import java.nio.ByteBuffer;
import java.nio.channels.SocketChannel;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;

import org.springframework.stereotype.Component;

import com.haproxy.ui.HaproxyProperties;

@Component
public class HaproxySocketClient {
    private static final int READ_BUFFER_SIZE = 4096;

    private final UnixDomainSocketAddress address;

    public HaproxySocketClient(HaproxyProperties properties) {
        this.address = UnixDomainSocketAddress.of(Path.of(properties.getSocket().getPath()));
    }

    public String send(String command) throws IOException {
        try (SocketChannel channel = SocketChannel.open(StandardProtocolFamily.UNIX)) {
            channel.connect(address);
            write(channel, command + "\n");
            return read(channel);
        }
    }

    private void write(SocketChannel channel, String text) throws IOException {
        ByteBuffer buffer = ByteBuffer.wrap(text.getBytes(StandardCharsets.UTF_8));
        while (buffer.hasRemaining()) {
            channel.write(buffer);
        }
    }

    private String read(SocketChannel channel) throws IOException {
        ByteArrayOutputStream response = new ByteArrayOutputStream();
        ByteBuffer buffer = ByteBuffer.allocate(READ_BUFFER_SIZE);
        int bytesRead;
        while ((bytesRead = channel.read(buffer)) > 0) {
            response.write(buffer.array(), 0, bytesRead);
            buffer.clear();
        }
        return response.toString(StandardCharsets.UTF_8);
    }
}
