
package com.shopsphere.config;

import com.shopsphere.model.User;
import com.shopsphere.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class AdminBootstrapRunner implements ApplicationRunner {

    private final UserRepository userRepository;

    @Value("${ADMIN_EMAIL:}")
    private String adminEmail;

    public AdminBootstrapRunner(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public void run(ApplicationArguments args) {

        System.out.println("Admin bootstrap started.");

        if (adminEmail == null || adminEmail.isBlank()) {
            System.out.println("ADMIN_EMAIL is empty.");
            return;
        }

        String targetEmail = adminEmail.trim();

        User user = userRepository.findAll()
                .stream()
                .filter(u -> u.getEmail() != null)
                .filter(u -> u.getEmail().trim()
                        .equalsIgnoreCase(targetEmail))
                .findFirst()
                .orElse(null);

        if (user == null) {
            System.out.println(
                "Account not found in current database."
            );
            return;
        }

        user.setRole("Admin");
        userRepository.save(user);

        System.out.println(
            "Admin role successfully assigned."
        );
    }
}
