
package com.shopsphere.service;

import com.shopsphere.model.PasswordResetToken;
import com.shopsphere.repository.PasswordResetTokenRepository;
import com.shopsphere.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;

@Service
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final JavaMailSender mailSender;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    @Value("${spring.mail.username}")
    private String senderEmail;

    public PasswordResetService(
            UserRepository userRepository,
            PasswordResetTokenRepository tokenRepository,
            JavaMailSender mailSender,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.mailSender = mailSender;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public void sendResetEmail(String email) {

        String normalizedEmail = email.trim().toLowerCase();

        var user = userRepository.findByEmail(normalizedEmail)
                .orElse(null);

        if (user == null) {
            return;
        }

        tokenRepository.deleteByEmail(normalizedEmail);

        byte[] randomBytes = new byte[32];
        new SecureRandom().nextBytes(randomBytes);

        String token = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setEmail(normalizedEmail);
        resetToken.setTokenHash(hashToken(token));
        resetToken.setExpiresAt(LocalDateTime.now().plusMinutes(15));

        tokenRepository.save(resetToken);

        String resetLink = frontendUrl
                + "/?resetToken=" + token;

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(senderEmail);
        message.setTo(normalizedEmail);
        message.setSubject("ShopSphere - Reset Your Password");
        message.setText(
                "Hello " + user.getName() + ",\n\n"
                + "Click the link below to reset your password:\n\n"
                + resetLink + "\n\n"
                + "This link expires in 15 minutes.\n"
                + "If you did not request this, ignore this email."
        );

        mailSender.send(message);
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {

        if (token == null || token.isBlank()
                || newPassword == null || newPassword.length() < 8) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a valid token and password of at least 8 characters."
            );
        }

        String tokenHash = hashToken(token);

        PasswordResetToken resetToken = tokenRepository
                .findByTokenHash(tokenHash)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid or expired reset link."
                ));

        if (resetToken.getExpiresAt().isBefore(LocalDateTime.now())) {

            tokenRepository.delete(resetToken);

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Reset link expired. Request a new one."
            );
        }

        var user = userRepository.findByEmail(resetToken.getEmail())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "User account not found."
                ));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        tokenRepository.delete(resetToken);
    }

    private String hashToken(String token) {

        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return Base64.getEncoder().encodeToString(hash);

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Unable to process reset token.", e
            );
        }
    }
}
