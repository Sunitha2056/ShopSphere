
package com.shopsphere.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "business_verification_results")
public class BusinessVerificationResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long businessId;

    private int verificationScore;

    @Column(nullable = false)
    private String recommendation;

    @Column(length = 5000)
    private String findings;

    private LocalDateTime checkedAt;

    public BusinessVerificationResult() {}

    @PrePersist
    public void prePersist() {
        checkedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Long getBusinessId() {
        return businessId;
    }

    public void setBusinessId(Long businessId) {
        this.businessId = businessId;
    }

    public int getVerificationScore() {
        return verificationScore;
    }

    public void setVerificationScore(int verificationScore) {
        this.verificationScore = verificationScore;
    }

    public String getRecommendation() {
        return recommendation;
    }

    public void setRecommendation(String recommendation) {
        this.recommendation = recommendation;
    }

    public String getFindings() {
        return findings;
    }

    public void setFindings(String findings) {
        this.findings = findings;
    }

    public LocalDateTime getCheckedAt() {
        return checkedAt;
    }
}
