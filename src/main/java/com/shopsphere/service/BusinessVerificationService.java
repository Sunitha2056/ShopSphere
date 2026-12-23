
package com.shopsphere.service;

import com.shopsphere.dto.BusinessVerificationRequest;
import com.shopsphere.enums.BusinessStatus;
import com.shopsphere.model.Business;
import com.shopsphere.repository.BusinessRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BusinessVerificationService {

    private final BusinessRepository businessRepository;

    public BusinessVerificationService(
            BusinessRepository businessRepository) {
        this.businessRepository = businessRepository;
    }

    public List<Business> getPendingBusinesses() {
        return businessRepository.findByStatus(
                BusinessStatus.PENDING);
    }

    public Business getBusinessById(Long businessId) {
        return businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Business not found."));
    }

    @Transactional
    public Business updateBusinessStatus(
            Long businessId,
            BusinessVerificationRequest request) {

        if (request == null || request.getStatus() == null) {
            throw new IllegalArgumentException(
                    "Verification status is required.");
        }

        Business business = getBusinessById(businessId);

        BusinessStatus newStatus;

        try {
            newStatus = BusinessStatus.valueOf(
                    request.getStatus().trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException(
                    "Invalid verification status.");
        }

        if (newStatus != BusinessStatus.APPROVED
                && newStatus != BusinessStatus.REJECTED
                && newStatus != BusinessStatus.MORE_INFORMATION_REQUIRED) {

            throw new IllegalArgumentException(
                    "This status cannot be assigned by Admin.");
        }

        if (newStatus != BusinessStatus.APPROVED
                && (request.getReason() == null
                || request.getReason().isBlank())) {

            throw new IllegalArgumentException(
                    "A reason is required for this decision.");
        }

        business.setStatus(newStatus);

        if (newStatus == BusinessStatus.APPROVED) {
            business.setRejectionReason(null);
        } else {
            business.setRejectionReason(
                    request.getReason().trim());
        }

        return businessRepository.save(business);
    }
}
