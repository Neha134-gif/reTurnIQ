import { API_BASE, saveSession } from "../services/api";
import React, { useState } from "react";

function Signup() {
  const [formData, setFormData] = useState({
    name: "",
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

    const name = formData.name.trim();
    const email = formData.email.trim();
    const password = formData.password;

    const emailRegex =
  /^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

    if (!name) {
      newErrors.name = "Full name is required";
    }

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
      const response = await fetch(`${API_BASE}/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrors({ submit: data.detail || "Unable to create account." });
        return;
      }

      if (data.status !== "success") {
        setErrors({ submit: data.message || "Unable to create account." });
        return;
      }

      if (data.access_token) {
        saveSession(data.access_token, data.user);
        window.location.href = "/dashboard";
      } else {
        window.location.href = "/login";
      }
    } catch (error) {
      console.error("Signup error:", error);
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
              Make every return
              <br />
              a <span>smarter decision.</span>
            </h1>

            <p>
              Build a clearer view of return risk, understand
              what drives it, and help your team act earlier.
            </p>
          </div>

          <div className="auth-brand-footer">
            <span>Predict returns.</span>
            <span>Understand risk.</span>
            <span>Protect revenue.</span>
          </div>
        </div>

        {/* Signup Form */}
        <div className="auth-form-section">

          <a href="/" className="auth-back-home">
            ← Back to home
          </a>

          <div className="auth-form-wrapper">

            <div className="auth-form-header">
              <h2>Create your account</h2>
              <p>Start using reTurnIQ for your business</p>
            </div>

            <form
              className="auth-form"
              onSubmit={handleSubmit}
            >

              {/* Full Name */}
              <div className="form-group">
                <label htmlFor="name">
                  Full name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className={errors.name ? "input-error" : ""}
                />

                {errors.name && (
                  <span className="form-error">
                    {errors.name}
                  </span>
                )}
              </div>

              {/* Email */}
              <div className="form-group">
                <label htmlFor="signup-email">
                  Work email
                </label>

                <input
                  id="signup-email"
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
                <label htmlFor="signup-password">
                  Password
                </label>

                <div
                  className={`password-input-wrapper ${
                    errors.password ? "password-error" : ""
                  }`}
                >
                  <input
                    id="signup-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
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
              </div>
{errors.submit && (
  <span className="form-error form-submit-error">
    {errors.submit}
  </span>
)}
              {/* Submit */}
              <button
                type="submit"
                className="auth-submit-button"
              >
                Create account
                <span>→</span>
              </button>

            </form>

            <p className="auth-switch">
              Already have an account?{" "}
              <a href="/login">
                Log in
              </a>
            </p>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Signup;