
import React, { useState } from "react";
import axios from "axios";
import "./Registration.css";

const API = "http://localhost:8080/api/v1";

const initialForm = {
  ownerName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  businessName: "",
  businessType: "",
  gstin: "",
  website: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  bankAccountHolder: "",
  bankName: "",
  accountNumber: "",
  confirmAccountNumber: "",
  ifscCode: ""
};

const steps = [
  "Owner Information",
  "Business Information",
  "Business Address",
  "Bank Details",
  "Review & Submit"
];

export default function Registration({ onBack, onRegistered }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (step === 0) {
      if (!form.ownerName || !form.email || !form.phone || !form.password) {
        return "Please complete all required owner details.";
      }

      if (!/^\S+@\S+\.\S+$/.test(form.email)) {
        return "Enter a valid email.";
      }

      if (form.password.length < 6) {
        return "Password must contain at least 6 characters.";
      }

      if (form.password !== form.confirmPassword) {
        return "Passwords do not match.";
      }
    }

    if (step === 1 && (!form.businessName || !form.businessType)) {
      return "Enter business name and business type.";
    }

    if (
      step === 2 &&
      (!form.addressLine1 || !form.city || !form.state || !form.postalCode)
    ) {
      return "Complete the required business address.";
    }

    if (step === 3) {
      if (
        !form.bankAccountHolder ||
        !form.bankName ||
        !form.accountNumber ||
        !form.ifscCode
      ) {
        return "Complete all required bank details.";
      }

      if (form.accountNumber !== form.confirmAccountNumber) {
        return "Bank account numbers do not match.";
      }
    }

    return "";
  };

  const next = () => {
    const message = validate();

    if (message) {
      setError(message);
      return;
    }

    setError("");
    setStep((current) => Math.min(current + 1, steps.length - 1));
  };

  const submit = async () => {
    setError("");
    setLoading(true);

    try {
      const payload = {
        ownerName: form.ownerName,
        email: form.email,
        phone: form.phone,
        password: form.password,
        businessName: form.businessName,
        businessType: form.businessType,
        gstin: form.gstin,
        website: form.website,
        addressLine1: form.addressLine1,
        addressLine2: form.addressLine2,
        city: form.city,
        state: form.state,
        postalCode: form.postalCode,
        country: form.country,
        bankAccountHolder: form.bankAccountHolder,
        bankName: form.bankName,
        accountNumber: form.accountNumber,
        ifscCode: form.ifscCode
      };

      const response = await axios.post(
        `${API}/business/register`,
        payload
      );

      const businessProfile = {
        ownerName: form.ownerName,
        email: form.email,
        businessName:
          response.data?.businessName || form.businessName,
        businessType:
          response.data?.businessType || form.businessType,
        businessId:
          response.data?.businessId || response.data?.id || null
      };

      localStorage.setItem(
        "shopsphere_business_profile",
        JSON.stringify(businessProfile)
      );

      setSuccess(response.data);

      if (onRegistered) {
        onRegistered(response.data);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const field = (label, name, type = "text", required = true) => (
    <label className="reg-field">
      <span>{label}{required ? " *" : ""}</span>
      <input
        name={name}
        type={type}
        value={form[name]}
        onChange={update}
        required={required}
        placeholder={`Enter ${label.toLowerCase()}`}
      />
    </label>
  );

  if (success) {
    return (
      <div className="reg-page">
        <div className="reg-success">
          <div className="reg-success-icon">✓</div>

          <h1>Application Submitted!</h1>

          <p>
            Your business registration has been submitted successfully.
          </p>

          <div className="reg-status">
            <strong>
              {success.businessName || form.businessName}
            </strong>

            <span>
              Application ID:{" "}
              {success.businessId || success.id || "Submitted"}
            </span>

            <span className="pending-status">
              PENDING VERIFICATION
            </span>
          </div>

          <p>Our Admin team will review your application.</p>

          <button className="reg-primary" onClick={onBack}>
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="reg-page">
      <div className="reg-card">
        <aside className="reg-sidebar">
          <div className="reg-brand">ShopSphere</div>

          <h1>Grow your business with us.</h1>

          <p>
            Register your business and manage your operations with ShopSphere.
          </p>

          <div className="reg-steps">
            {steps.map((item, index) => (
              <div
                key={item}
                className={`reg-step ${
                  index === step ? "active" : ""
                } ${index < step ? "completed" : ""}`}
              >
                <span>{index < step ? "✓" : index + 1}</span>
                <p>{item}</p>
              </div>
            ))}
          </div>
        </aside>

        <main className="reg-main">
          <div className="reg-heading">
            <span>
              STEP {step + 1} OF {steps.length}
            </span>

            <h2>{steps[step]}</h2>

            <p>
              Enter your details to complete business registration.
            </p>
          </div>

          {error && <div className="reg-error">{error}</div>}

          {step === 0 && (
            <div className="reg-grid">
              {field("Owner Name", "ownerName")}
              {field("Email Address", "email", "email")}
              {field("Mobile Number", "phone", "tel")}
              {field("Password", "password", "password")}
              {field("Confirm Password", "confirmPassword", "password")}
            </div>
          )}

          {step === 1 && (
            <div className="reg-grid">
              {field("Business Name", "businessName")}

              <label className="reg-field">
                <span>Business Type *</span>

                <select
                  name="businessType"
                  value={form.businessType}
                  onChange={update}
                >
                  <option value="">Select business type</option>
                  <option>Retail</option>
                  <option>Wholesale</option>
                  <option>Manufacturing</option>
                  <option>Services</option>
                  <option>Food & Beverage</option>
                  <option>Electronics</option>
                  <option>Other</option>
                </select>
              </label>

              {field("GSTIN", "gstin", "text", false)}
              {field("Website", "website", "url", false)}
            </div>
          )}

          {step === 2 && (
            <div className="reg-grid">
              {field("Address Line 1", "addressLine1")}
              {field("Address Line 2", "addressLine2", "text", false)}
              {field("City", "city")}
              {field("State", "state")}
              {field("Postal Code", "postalCode")}
              {field("Country", "country")}
            </div>
          )}

          {step === 3 && (
            <div className="reg-grid">
              {field("Account Holder Name", "bankAccountHolder")}
              {field("Bank Name", "bankName")}
              {field("Account Number", "accountNumber", "password")}
              {field("Confirm Account Number", "confirmAccountNumber", "password")}
              {field("IFSC Code", "ifscCode")}
            </div>
          )}

          {step === 4 && (
            <div className="reg-review">
              <h3>Review your application</h3>

              <p><strong>Owner:</strong> {form.ownerName}</p>
              <p><strong>Email:</strong> {form.email}</p>
              <p><strong>Phone:</strong> {form.phone}</p>
              <p><strong>Business:</strong> {form.businessName}</p>
              <p><strong>Type:</strong> {form.businessType}</p>

              <p>
                <strong>Address:</strong> {form.addressLine1},{" "}
                {form.city}, {form.state} - {form.postalCode}
              </p>

              <p><strong>Bank:</strong> {form.bankName}</p>

              <p className="reg-note">
                By submitting, you confirm that the information provided is
                accurate. Your application will remain pending until Admin
                verification.
              </p>
            </div>
          )}

          <div className="reg-actions">
            <button
              className="reg-secondary"
              onClick={() =>
                step === 0 ? onBack?.() : setStep(step - 1)
              }
              disabled={loading}
            >
              Back
            </button>

            {step < 4 ? (
              <button className="reg-primary" onClick={next}>
                Continue →
              </button>
            ) : (
              <button
                className="reg-primary"
                onClick={submit}
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit Application"}
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
