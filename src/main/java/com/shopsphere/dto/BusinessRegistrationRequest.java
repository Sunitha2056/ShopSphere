package com.shopsphere.dto;

public class BusinessRegistrationRequest {
    private String ownerName;
    private String email;
    private String phone;
    private String password;

    private String businessName;
    private String businessType;
    private String gstin;
    private String website;

    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String postalCode;
    private String country;

    private String bankAccountHolder;
    private String bankName;
    private String accountNumber;
    private String ifscCode;

    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String v) { ownerName = v; }

    public String getEmail() { return email; }
    public void setEmail(String v) { email = v; }

    public String getPhone() { return phone; }
    public void setPhone(String v) { phone = v; }

    public String getPassword() { return password; }
    public void setPassword(String v) { password = v; }

    public String getBusinessName() { return businessName; }
    public void setBusinessName(String v) { businessName = v; }

    public String getBusinessType() { return businessType; }
    public void setBusinessType(String v) { businessType = v; }

    public String getGstin() { return gstin; }
    public void setGstin(String v) { gstin = v; }

    public String getWebsite() { return website; }
    public void setWebsite(String v) { website = v; }

    public String getAddressLine1() { return addressLine1; }
    public void setAddressLine1(String v) { addressLine1 = v; }

    public String getAddressLine2() { return addressLine2; }
    public void setAddressLine2(String v) { addressLine2 = v; }

    public String getCity() { return city; }
    public void setCity(String v) { city = v; }

    public String getState() { return state; }
    public void setState(String v) { state = v; }

    public String getPostalCode() { return postalCode; }
    public void setPostalCode(String v) { postalCode = v; }

    public String getCountry() { return country; }
    public void setCountry(String v) { country = v; }

    public String getBankAccountHolder() { return bankAccountHolder; }
    public void setBankAccountHolder(String v) { bankAccountHolder = v; }

    public String getBankName() { return bankName; }
    public void setBankName(String v) { bankName = v; }

    public String getAccountNumber() { return accountNumber; }
    public void setAccountNumber(String v) { accountNumber = v; }

    public String getIfscCode() { return ifscCode; }
    public void setIfscCode(String v) { ifscCode = v; }
}