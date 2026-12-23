
import React, { useState } from "react";
import "./Login.css";

export default function Login({ onLogin }) {
  const [role, setRole] = useState("Admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter your email and password.");
      return;
    }

    // Temporary UI demonstration only.
    // Real authentication will be connected to the backend.
    if (onLogin) {
      onLogin({ email, role });
    }
  };

  return (
    <div className="login-page">
      <div className="login-background-shape shape-one"></div>
      <div className="login-background-shape shape-two"></div>

      <div className="login-card">
        <div className="login-brand">
          <div className="brand-symbol">S</div>
          <h1>ShopSphere</h1>
          <p>Commerce Management</p>
          <div className="brand-bottom">SHOP SMART. MANAGE BETTER.</div>
        </div>

        <div className="login-form-section">
          <form onSubmit={handleSubmit}>
            <h2>Sign in</h2>
            <p className="login-subtitle">
              Welcome back! Sign in to your account.
            </p>

            <label>Login as</label>
            <div className="role-selection">
              <button
                type="button"
                className={role === "Admin" ? "role-active" : ""}
                onClick={() => setRole("Admin")}
              >
                Admin
              </button>

              <button
                type="button"
                className={role === "Customer" ? "role-active" : ""}
                onClick={() => setRole("Customer")}
              >
                Customer
              </button>
            </div>

            <label htmlFor="email">Your email</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label htmlFor="password">Password</label>
            <div className="password-field">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <div className="forgot-password">
              <a href="#forgot-password">Forgot Password?</a>
            </div>

            <button type="submit" className="sign-in-button">
              SIGN IN
            </button>

            <p className="signup-text">
              Not a member? <a href="#register">Sign up</a>
            </p>
          </form>
        </div>
      </div>

      <p className="login-footer">
        © 2026 ShopSphere. All rights reserved.
      </p>
    </div>
  );
}
