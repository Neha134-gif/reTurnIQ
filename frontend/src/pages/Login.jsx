import { API_BASE, saveSession } from "../services/api";
import React, { useState } from "react";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const email = formData.email.trim();
    const password = formData.password;

    // Proper email format
    const emailRegex =
  /^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!email) {
      newErrors.email = "Email address is required";
    } else if (!emailRegex.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrors({ submit: data.detail || "Unable to log in." });
        return;
      }

      if (data.status !== "success" || !data.access_token) {
        setErrors({ submit: data.message || "Unable to log in." });
        return;
      }

      saveSession(data.access_token, data.user);
      window.location.href = "/dashboard";
    } catch (error) {
      console.error("Login error:", error);
      setErrors({
        submit: "Unable to connect to the server. Please try again.",
      });
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">

        {/* Left Brand Section */}
        <div className="auth-brand">
          <a href="/" className="auth-logo">
            <img
              src="/logo/returniq-icon.svg"
              alt="reTurnIQ"
              className="auth-logo-icon"
            />

            <span>
              reTurn<span>IQ</span>
            </span>
          </a>

          <div className="auth-brand-content">
            <span className="auth-eyebrow">
              RETURN INTELLIGENCE
            </span>

            <h1>
              Turn return risk
              <br />
              into <span>better decisions.</span>
            </h1>

            <p>
              Predict high-risk returns, understand why they happen,
              and take action before they impact your revenue.
            </p>
          </div>

          <div className="auth-brand-footer">
            <span>Predict returns.</span>
            <span>Understand risk.</span>
            <span>Protect revenue.</span>
          </div>
        </div>

        {/* Login Form */}
        <div className="auth-form-section">

          <a href="/" className="auth-back-home">
            ← Back to home
          </a>

          <div className="auth-form-wrapper">

            <div className="auth-form-header">
              <h2>Welcome back</h2>
              <p>Log in to your reTurnIQ account</p>
            </div>

            <form
              className="auth-form"
              onSubmit={handleSubmit}
            >

              {/* Email */}
              <div className="form-group">
                <label htmlFor="email">
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                  className={errors.email ? "input-error" : ""}
                />

                {errors.email && (
                  <span className="form-error">
                    {errors.email}
                  </span>
                )}
              </div>

              {/* Password */}
              <div className="form-group">
                <label htmlFor="password">
                  Password
                </label>

                <div
                  className={`password-input-wrapper ${
                    errors.password ? "password-error" : ""
                  }`}
                >
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 3l18 18"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                        <path
                          d="M10.6 10.7a2 2 0 002.7 2.7"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                        <path
                          d="M9.9 5.2A10.8 10.8 0 0112 5c5.1 0 8.4 4.2 9.5 6.1a1.7 1.7 0 010 1.8 15.4 15.4 0 01-3.2 3.7M6.1 6.1a15.2 15.2 0 00-3.6 5 1.7 1.7 0 000 1.8C3.6 14.8 6.9 19 12 19a9.9 9.9 0 004-.8"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6z"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinejoin="round"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="2.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        />
                      </svg>
                    )}
                  </button>
                </div>

                {errors.password && (
                  <span className="form-error">
                    {errors.password}
                  </span>
                )}

                <div className="forgot-password">
                  <a href="/forgot-password">
                    Forgot password?
                  </a>
                </div>
              </div>
            
            {errors.submit && (
  <div className="login-submit-error">
    <span className="form-error">
      {errors.submit}
    </span>

    {errors.submit === "No account found with this email." && (
      <a href="/signup" className="login-create-link">
        Create now →
      </a>
    )}
  </div>
)}

              {/* Submit */}
              <button
                type="submit"
                className="auth-submit-button"
              >
                Log in
                <span>→</span>
              </button>

            </form>

            <p className="auth-switch">
              Don't have an account?{" "}
              <a href="/signup">
                Create now
              </a>
            </p>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;