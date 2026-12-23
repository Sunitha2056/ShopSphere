
package com.shopsphere.service;

import com.shopsphere.dto.BusinessRegistrationRequest;
import com.shopsphere.enums.BusinessStatus;
import com.shopsphere.model.Business;
import com.shopsphere.model.User;
import com.shopsphere.repository.BusinessRepository;
import com.shopsphere.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Base64;

@Service
public class BusinessRegistrationService {

    private final BusinessRepository businessRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bank.encryption-key:}")
    private String encryptionKey;

    public BusinessRegistrationService(
            BusinessRepository businessRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.businessRepository = businessRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public Business registerBusiness(BusinessRegistrationRequest request) {

        if (request == null
                || blank(request.getOwnerName())
                || blank(request.getEmail())
                || blank(request.getPhone())
                || blank(request.getPassword())
                || blank(request.getBusinessName())
                || blank(request.getBusinessType())
                || blank(request.getAddressLine1())
                || blank(request.getCity())
                || blank(request.getState())
                || blank(request.getPostalCode())
                || blank(request.getBankAccountHolder())
                || blank(request.getBankName())
                || blank(request.getAccountNumber())
                || blank(request.getIfscCode())) {
            throw new IllegalArgumentException(
                    "Please complete all required fields.");
        }

        if (request.getPassword().length() < 8) {
            throw new IllegalArgumentException(
                    "Password must contain at least 8 characters.");
        }

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "Email is already registered.");
        }

        String encryptedAccount =
                encryptAccountNumber(request.getAccountNumber());

        User user = new User();
        user.setName(request.getOwnerName().trim());
        user.setEmail(email);
        user.setPhone(request.getPhone().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("BusinessOwner");

        User savedUser = userRepository.save(user);

        Business business = new Business();

        business.setOwnerUserId(savedUser.getId());
        business.setBusinessName(request.getBusinessName().trim());
        business.setBusinessType(request.getBusinessType().trim());
        business.setGstin(request.getGstin());
        business.setWebsite(request.getWebsite());

        business.setAddressLine1(request.getAddressLine1());
        business.setAddressLine2(request.getAddressLine2());
        business.setCity(request.getCity());
        business.setState(request.getState());
        business.setPostalCode(request.getPostalCode());
        business.setCountry(
                blank(request.getCountry()) ? "India" : request.getCountry());

        business.setBankAccountHolder(request.getBankAccountHolder());
        business.setBankName(request.getBankName());
        business.setEncryptedBankAccountNumber(encryptedAccount);
        business.setIfscCode(request.getIfscCode());

        business.setStatus(BusinessStatus.PENDING);

        return businessRepository.save(business);
    }

    private boolean blank(String value) {
        return value == null || value.isBlank();
    }

    private String encryptAccountNumber(String accountNumber) {

        try {
            if (encryptionKey == null || encryptionKey.isBlank()) {
                throw new IllegalStateException(
                        "Bank encryption key is not configured.");
            }

            byte[] key = Base64.getDecoder().decode(encryptionKey);

            if (key.length != 32) {
                throw new IllegalStateException(
                        "Bank encryption key must be 32 bytes.");
            }

            byte[] iv = new byte[12];
            new SecureRandom().nextBytes(iv);

            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");

            cipher.init(
                    Cipher.ENCRYPT_MODE,
                    new SecretKeySpec(key, "AES"),
                    new GCMParameterSpec(128, iv));

            byte[] encrypted = cipher.doFinal(
                    accountNumber.getBytes(StandardCharsets.UTF_8));

            byte[] combined = new byte[iv.length + encrypted.length];

            System.arraycopy(iv, 0, combined, 0, iv.length);
            System.arraycopy(
                    encrypted, 0, combined, iv.length, encrypted.length);

            return Base64.getEncoder().encodeToString(combined);

        } catch (IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalStateException(
                    "Unable to securely encrypt bank account details.");
        }
    }
}
