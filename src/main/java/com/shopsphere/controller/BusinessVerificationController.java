
package com.shopsphere.controller;

import com.shopsphere.dto.BusinessVerificationRequest;
import com.shopsphere.model.Business;
import com.shopsphere.service.BusinessVerificationService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/businesses")
public class BusinessVerificationController {

    private final BusinessVerificationService verificationService;

    public BusinessVerificationController(
            BusinessVerificationService verificationService) {
        this.verificationService = verificationService;
    }

    @GetMapping("/pending")
    public ResponseEntity<List<Map<String, Object>>> getPendingBusinesses() {
        List<Map<String, Object>> result =
                verificationService.getPendingBusinesses()
                        .stream()
                        .map(this::safeBusinessDetails)
                        .toList();

        return ResponseEntity.ok(result);
    }

    @GetMapping("/{businessId}")
    public ResponseEntity<Map<String, Object>> getBusiness(
            @PathVariable Long businessId) {

        Business business =
                verificationService.getBusinessById(businessId);

        return ResponseEntity.ok(safeBusinessDetails(business));
    }

    @PutMapping("/{businessId}/verification")
    public ResponseEntity<Map<String, Object>> updateVerification(
            @PathVariable Long businessId,
            @RequestBody BusinessVerificationRequest request) {

        Business business =
                verificationService.updateBusinessStatus(
                        businessId, request);

        return ResponseEntity.ok(safeBusinessDetails(business));
    }

    private Map<String, Object> safeBusinessDetails(Business business) {
        Map<String, Object> details = new LinkedHashMap<>();

        details.put("businessId", business.getBusinessId());
        details.put("businessName", business.getBusinessName());
        details.put("businessType", business.getBusinessType());
        details.put("gstin", business.getGstin());
        details.put("website", business.getWebsite());
        details.put("status", business.getStatus().name());
        details.put("rejectionReason", business.getRejectionReason());
        details.put("createdAt", business.getCreatedAt());

        return details;
    }
}
