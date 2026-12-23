
package com.shopsphere.service;

import com.shopsphere.model.Business;
import com.shopsphere.model.BusinessDocument;
import com.shopsphere.model.BusinessVerificationResult;
import com.shopsphere.repository.BusinessRepository;
import com.shopsphere.repository.BusinessDocumentRepository;
import com.shopsphere.repository.BusinessVerificationResultRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class AIVerificationService {

    private final BusinessRepository businessRepository;
    private final BusinessDocumentRepository documentRepository;
    private final BusinessVerificationResultRepository resultRepository;

    public AIVerificationService(
            BusinessRepository businessRepository,
            BusinessDocumentRepository documentRepository,
            BusinessVerificationResultRepository resultRepository) {

        this.businessRepository = businessRepository;
        this.documentRepository = documentRepository;
        this.resultRepository = resultRepository;
    }

    @Transactional
    public BusinessVerificationResult analyzeBusiness(Long businessId) {

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Business not found."));

        List<BusinessDocument> documents =
                documentRepository.findByBusinessId(businessId);

        List<String> findings = new ArrayList<>();

        int score = 0;

        // Business information checks
        if (hasText(business.getBusinessName())) {
            score += 15;
            findings.add("Business name provided.");
        } else {
            findings.add("Business name is missing.");
        }

        if (hasText(business.getBusinessType())) {
            score += 10;
            findings.add("Business type provided.");
        } else {
            findings.add("Business type is missing.");
        }

        if (hasText(business.getAddressLine1())
                && hasText(business.getCity())
                && hasText(business.getState())
                && hasText(business.getPostalCode())) {

            score += 15;
            findings.add("Business address information provided.");
        } else {
            findings.add("Business address information is incomplete.");
        }

        if (hasText(business.getBankName())
                && hasText(business.getIfscCode())
                && hasText(business.getEncryptedBankAccountNumber())) {

            score += 10;
            findings.add("Bank details provided.");
        } else {
            findings.add("Bank details are incomplete.");
        }

        // Document checks
        Set<String> documentTypes = documents.stream()
                .map(d -> d.getDocumentType().name())
                .collect(Collectors.toSet());

        if (documentTypes.contains("BUSINESS_REGISTRATION")) {
            score += 15;
            findings.add("Business registration document uploaded.");
        } else {
            findings.add("Business registration document is missing.");
        }

        if (documentTypes.contains("PAN_CARD")) {
            score += 15;
            findings.add("PAN document uploaded.");
        } else {
            findings.add("PAN document is missing.");
        }

        if (documentTypes.contains("ADDRESS_PROOF")) {
            score += 10;
            findings.add("Address proof uploaded.");
        } else {
            findings.add("Address proof is missing.");
        }

        if (documentTypes.contains("CANCELLED_CHEQUE")
                || documentTypes.contains("BANK_PROOF")) {
            score += 10;
            findings.add("Bank proof uploaded.");
        } else {
            findings.add("Bank proof is missing.");
        }

        // GSTIN format check, when supplied
        String gstin = business.getGstin();

        if (hasText(gstin)) {
            boolean validGstin = Pattern.compile(
                    "^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$")
                    .matcher(gstin.trim().toUpperCase())
                    .matches();

            if (validGstin) {
                findings.add("GSTIN format check passed.");
            } else {
                findings.add("GSTIN format check failed. Manual review required.");
                score -= 10;
            }
        } else {
            findings.add("GSTIN not provided. Check whether it is applicable.");
        }

        score = Math.max(0, Math.min(score, 100));

        String recommendation;

        boolean requiredDocumentsPresent =
                documentTypes.contains("BUSINESS_REGISTRATION")
                && documentTypes.contains("PAN_CARD")
                && documentTypes.contains("ADDRESS_PROOF")
                && (documentTypes.contains("CANCELLED_CHEQUE")
                    || documentTypes.contains("BANK_PROOF"));

        if (!requiredDocumentsPresent) {
            recommendation = "MORE_INFORMATION_REQUIRED";
        } else if (score >= 85) {
            recommendation = "APPROVAL_RECOMMENDED";
        } else {
            recommendation = "MANUAL_REVIEW";
        }

        BusinessVerificationResult result =
                new BusinessVerificationResult();

        result.setBusinessId(businessId);
        result.setVerificationScore(score);
        result.setRecommendation(recommendation);
        result.setFindings(String.join("\n", findings));

        return resultRepository.save(result);
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
