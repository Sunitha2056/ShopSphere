
package com.shopsphere.repository;

import com.shopsphere.model.BusinessDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BusinessDocumentRepository
        extends JpaRepository<BusinessDocument, Long> {

    List<BusinessDocument> findByBusinessId(Long businessId);
}
