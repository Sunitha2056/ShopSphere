
package com.shopsphere.controller;

import com.shopsphere.dto.BusinessRegistrationRequest;
import com.shopsphere.dto.BusinessStatusResponse;
import com.shopsphere.model.Business;
import com.shopsphere.repository.BusinessRepository;
import com.shopsphere.service.BusinessRegistrationService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/business")
public class BusinessRegistrationController {

    private final BusinessRegistrationService registrationService;
    private final BusinessRepository businessRepository;

    public BusinessRegistrationController(
            BusinessRegistrationService registrationService,
            BusinessRepository businessRepository) {

        this.registrationService = registrationService;
        this.businessRepository = businessRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerBusiness(
            @RequestBody BusinessRegistrationRequest request) {

        try {
            Business business =
                    registrationService.registerBusiness(request);

            return ResponseEntity.status(HttpStatus.CREATED).body(
                    new BusinessStatusResponse(
                            business.getBusinessId(),
                            business.getBusinessName(),
                            business.getStatus().name(),
                            "Registration submitted. Awaiting Admin verification."
                    )
            );

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage()));

        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(
                    Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/my-status")
    public ResponseEntity<?> getMyBusinessStatus(
            Authentication authentication) {

        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        var user = businessRepository.findByOwnerUserId(
                getUserId(authentication.getName()));

        if (user.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Business business = user.get();

        return ResponseEntity.ok(
                new BusinessStatusResponse(
                        business.getBusinessId(),
                        business.getBusinessName(),
                        business.getStatus().name(),
                        business.getRejectionReason()
                )
        );
    }

    private Long getUserId(String email) {
        // Implemented through the authenticated user repository.
        throw new UnsupportedOperationException(
                "User ID lookup will be connected in the next integration step.");
    }
}
