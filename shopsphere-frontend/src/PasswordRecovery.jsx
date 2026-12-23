
import { useState } from "react";
import axios from "axios";

const API = "http://localhost:8080/api/v1";

export default function PasswordRecovery({
  mode,
  token = "",
  onBack
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleForgotPassword = async event => {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${API}/auth/forgot-password`,
        { email }
      );

      setMessage(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to send reset link. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async event => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API}/auth/reset-password`,
        {
          token,
          password
        }
      );

      setMessage(response.data.message);
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Reset link is invalid or expired. Please request a new link."
      );
    } finally {
      setLoading(false);
    }
  };

  const isReset = mode === "reset";

  return (
    <div className="auth-container">
      <form
        className="auth-card"
        onSubmit={
          isReset
            ? handleResetPassword
            : handleForgotPassword
        }
      >
        <div className="auth-logo">S</div>

        <h1>ShopSphere</h1>

        <p>
          {isReset
            ? "Create your new password"
            : "Reset your account password"}
        </p>

        {error && (
          <div className="error-banner">
            {error}
          </div>
        )}

        {message && (
          <div className="success-banner">
            {message}
          </div>
        )}

        {!isReset ? (
          <>
            <label>Email Address</label>

            <input
              type="email"
              required
              placeholder="Enter your registered email"
              value={email}
              onChange={event => setEmail(event.target.value)}
            />
          </>
        ) : (
          <>
            <label>New Password</label>

            <input
              type="password"
              required
              minLength={8}
              placeholder="Enter new password"
              value={password}
              onChange={event => setPassword(event.target.value)}
            />

            <label>Confirm Password</label>

            <input
              type="password"
              required
              minLength={8}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={event =>
                setConfirmPassword(event.target.value)
              }
            />
          </>
        )}

        <button
          className="primary-button"
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Please wait..."
            : isReset
              ? "Reset Password"
              : "Send Reset Link"}
        </button>

        <p className="auth-register">
          Remember your password?{" "}
          <button type="button" onClick={onBack}>
            Back to Login
          </button>
        </p>
      </form>
    </div>
  );
}
