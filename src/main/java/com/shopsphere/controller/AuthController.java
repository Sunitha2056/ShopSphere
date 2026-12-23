
package com.shopsphere.controller;

import com.shopsphere.config.JwtService;
import com.shopsphere.model.User;
import com.shopsphere.repository.UserRepository;
import com.shopsphere.service.PasswordResetService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final PasswordResetService passwordResetService;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            PasswordResetService passwordResetService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.passwordResetService = passwordResetService;
    }

    // ================= REGISTER =================

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody RegisterRequest request) {

        if (request == null
                || request.name() == null || request.name().isBlank()
                || request.email() == null || request.email().isBlank()
                || request.phone() == null || request.phone().isBlank()
                || request.password() == null
                || request.password().length() < 6) {

            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "Please provide valid registration details.")
            );
        }

        String email = request.email().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                    Map.of("message", "Email already registered.")
            );
        }

        User user = new User();

        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPhone(request.phone());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole("Customer");

        User saved = userRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "Registration successful.",
                        "id", saved.getId(),
                        "name", saved.getName(),
                        "email", saved.getEmail(),
                        "role", saved.getRole()
                )
        );
    }

    // ================= LOGIN =================

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request) {

        if (request == null
                || request.email() == null
                || request.password() == null) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Email and password are required.")
            );
        }

        User user = userRepository.findByEmail(
                request.email().trim().toLowerCase()
        ).orElse(null);

        if (user == null || !passwordEncoder.matches(
                request.password(), user.getPassword())) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    Map.of("message", "Invalid email or password.")
            );
        }

        String token = jwtService.generateToken(
                user.getEmail(),
                user.getRole()
        );

        return ResponseEntity.ok(
                Map.of(
                        "message", "Login successful.",
                        "token", token,
                        "id", user.getId(),
                        "name", user.getName(),
                        "email", user.getEmail(),
                        "role", user.getRole()
                )
        );
    }

    // ================= FORGOT PASSWORD =================

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(
            @RequestBody ForgotPasswordRequest request) {

        if (request == null
                || request.email() == null
                || request.email().isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Email is required.")
            );
        }

        passwordResetService.sendResetEmail(request.email());

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "If an account exists for that email, a reset link has been sent."
                )
        );
    }

    // ================= RESET PASSWORD =================

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
            @RequestBody ResetPasswordRequest request) {

        if (request == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Reset details are required.")
            );
        }

        passwordResetService.resetPassword(
                request.token(),
                request.password()
        );

        return ResponseEntity.ok(
                Map.of("message", "Password reset successful.")
        );
    }

    // ================= REQUEST RECORDS =================

    public record RegisterRequest(
            String name,
            String email,
            String phone,
            String password
    ) {}

    public record LoginRequest(
            String email,
            String password
    ) {}

    public record ForgotPasswordRequest(
            String email
    ) {}

    public record ResetPasswordRequest(
            String token,
            String password
    ) {}
}
