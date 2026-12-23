
package com.shopsphere.repository;

import com.shopsphere.model.BusinessVerificationResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BusinessVerificationResultRepository
        extends JpaRepository<BusinessVerificationResult, Long> {

    List<BusinessVerificationResult> findByBusinessId(Long businessId);

    Optional<BusinessVerificationResult>
        findTopByBusinessIdOrderByCheckedAtDesc(Long businessId);
}
