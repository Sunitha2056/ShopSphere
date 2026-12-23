
package com.shopsphere.repository;

import com.shopsphere.model.Business;
import com.shopsphere.enums.BusinessStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BusinessRepository
        extends JpaRepository<Business, Long> {

    Optional<Business> findByOwnerUserId(Long ownerUserId);

    List<Business> findByStatus(BusinessStatus status);

    boolean existsByOwnerUserId(Long ownerUserId);
}
