package com.haproxy.ui.system;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.stereotype.Component;

@Component
public class ProcessRunner {

    public static class Result {
        private final int exitCode;
        private final String output;

        public Result(int exitCode, String output) {
            this.exitCode = exitCode;
            this.output = output;
        }

        public int getExitCode() {
            return exitCode;
        }

        public String getOutput() {
            return output;
        }

        public boolean succeeded() {
            return exitCode == 0;
        }
    }

    public Result run(List<String> command) throws IOException, InterruptedException {
        return run(command, null);
    }

    public Result run(List<String> command, String stdin) throws IOException, InterruptedException {
        ProcessBuilder builder = new ProcessBuilder(command);
        builder.redirectErrorStream(true);
        Process process = builder.start();
        if (stdin != null) {
            feed(process, stdin);
        }
        String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        return new Result(process.waitFor(), output);
    }

    private void feed(Process process, String stdin) throws IOException {
        try (OutputStream os = process.getOutputStream()) {
            os.write((stdin + "\n").getBytes(StandardCharsets.UTF_8));
            os.flush();
        }
    }
}
