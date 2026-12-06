package com.haproxy.ui.system;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.haproxy.ui.HaproxyProperties;

@Service
public class HaproxyProcessService {
    private final HaproxyProperties properties;
    private final ProcessRunner runner;

    public HaproxyProcessService(HaproxyProperties properties, ProcessRunner runner) {
        this.properties = properties;
        this.runner = runner;
    }

    public ValidationResult validateConfig() throws IOException, InterruptedException {
        ProcessRunner.Result result = runner.run(validationCommand());
        return new ValidationResult(result.succeeded(), result.getOutput());
    }

    public RestartResult restart(String sudoPassword) throws IOException, InterruptedException {
        ValidationResult validation = validateConfig();
        if (!validation.isValid()) {
            return new RestartResult(false, "Configuration invalide. Redémarrage annulé.", validation.getOutput());
        }
        ProcessRunner.Result result = runner.run(
                List.of("sudo", "-S", "-p", "", "systemctl", "restart", "haproxy"), sudoPassword);
        return new RestartResult(result.succeeded(), restartMessage(result), result.getOutput());
    }

    private List<String> validationCommand() {
        List<String> command = new ArrayList<>(
                List.of(properties.getBinary().getPath(), "-c", "-f", properties.getConfig().getPath()));
        String extra = properties.getConfig().getExtraPath();
        if (extra != null && !extra.isBlank() && Files.isDirectory(Path.of(extra))) {
            command.addAll(List.of("-f", extra));
        }
        return command;
    }

    private String restartMessage(ProcessRunner.Result result) {
        return result.succeeded()
                ? "HAProxy redémarré avec succès."
                : "Échec du redémarrage (mot de passe incorrect ?)";
    }
}
