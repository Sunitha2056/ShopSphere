
package com.shopsphere.controller;

import com.shopsphere.model.BusinessVerificationResult;
import com.shopsphere.repository.BusinessVerificationResultRepository;
import com.shopsphere.service.AIVerificationService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/v1/admin/businesses")
public class AIVerificationController {

    private final AIVerificationService aiVerificationService;
    private final BusinessVerificationResultRepository resultRepository;

    public AIVerificationController(
            AIVerificationService aiVerificationService,
            BusinessVerificationResultRepository resultRepository) {
        this.aiVerificationService = aiVerificationService;
        this.resultRepository = resultRepository;
    }

    // Run AI preliminary verification
    @PostMapping("/{businessId}/ai-analysis")
    public ResponseEntity<BusinessVerificationResult> analyzeBusiness(
            @PathVariable Long businessId) {

        BusinessVerificationResult result =
                aiVerificationService.analyzeBusiness(businessId);

        return ResponseEntity.ok(result);
    }

    // Get latest AI verification result
    @GetMapping("/{businessId}/ai-analysis/latest")
    public ResponseEntity<BusinessVerificationResult> getLatestAnalysis(
            @PathVariable Long businessId) {

        Optional<BusinessVerificationResult> result =
                resultRepository.findTopByBusinessIdOrderByCheckedAtDesc(businessId);

        return result.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
