
package com.shopsphere.dto;

public class BusinessStatusResponse {

    private Long businessId;
    private String businessName;
    private String status;
    private String message;

    public BusinessStatusResponse() {
    }

    public BusinessStatusResponse(
            Long businessId,
            String businessName,
            String status,
            String message) {
        this.businessId = businessId;
        this.businessName = businessName;
        this.status = status;
        this.message = message;
    }

    public Long getBusinessId() { return businessId; }
    public String getBusinessName() { return businessName; }
    public String getStatus() { return status; }
    public String getMessage() { return message; }
}
