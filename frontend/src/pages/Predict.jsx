import React, { useState } from "react";

import { authFetch, clearSession } from "../services/api";

const INITIAL_FORM = {
  customer_age: 28,
  product_price: 1850,
  discount_percent: 45,
  product_rating: 3.5,
  past_purchase_count: 6,
  past_return_rate: 0.45,
  delivery_delay_days: 2,
  session_length_minutes: 16,
  num_product_views: 15,
  device_type: "mobile",
  product_category: "clothing",
  shipping_method: "express",
  payment_method: "credit_card",
  used_coupon: 1,
};

const PRESETS = {
  high: {
    customer_age: 24,
    product_price: 2499,
    discount_percent: 60,
    product_rating: 2.8,
    past_purchase_count: 5,
    past_return_rate: 0.72,
    delivery_delay_days: 4,
    session_length_minutes: 24,
    num_product_views: 28,
    device_type: "mobile",
    product_category: "clothing",
    shipping_method: "express",
    payment_method: "credit_card",
    used_coupon: 1,
  },
  low: {
    customer_age: 45,
    product_price: 899,
    discount_percent: 5,
    product_rating: 4.8,
    past_purchase_count: 20,
    past_return_rate: 0.05,
    delivery_delay_days: 0,
    session_length_minutes: 9,
    num_product_views: 3,
    device_type: "desktop",
    product_category: "books",
    shipping_method: "standard",
    payment_method: "debit_card",
    used_coupon: 0,
  },
};

function Predict() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [updatingDecision, setUpdatingDecision] = useState(false);

  const [currentUser] = useState(() => {
    try {
      const saved = localStorage.getItem("returniq_user");
      if (!saved) return { name: "User", email: "Business account" };
      const parsed = JSON.parse(saved);
      const userObj = parsed.user || parsed;
      return {
        name: userObj.name || userObj.email?.split("@")[0] || "User",
        email: userObj.email || "Business account",
      };
    } catch {
      return { name: "User", email: "Business account" };
    }
  });

  const userInitial = (currentUser.name || "U").charAt(0).toUpperCase();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const applyPreset = (type) => {
    setForm(PRESETS[type]);
    setError("");
    setResult(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      customer_age: parseInt(form.customer_age, 10),
      product_price: parseFloat(form.product_price),
      discount_percent: parseFloat(form.discount_percent),
      product_rating: parseFloat(form.product_rating),
      past_purchase_count: parseInt(form.past_purchase_count, 10),
      past_return_rate: parseFloat(form.past_return_rate),
      delivery_delay_days: parseFloat(form.delivery_delay_days),
      session_length_minutes: parseFloat(form.session_length_minutes),
      num_product_views: parseInt(form.num_product_views, 10),
      device_type: form.device_type,
      product_category: form.product_category,
      shipping_method: form.shipping_method,
      payment_method: form.payment_method,
      used_coupon: parseInt(form.used_coupon, 10),
    };

    try {
      const response = await authFetch(`/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Prediction failed.");
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (decision) => {
    if (!result?.id) return;
    setUpdatingDecision(true);
    try {
      const response = await authFetch(`/orders/${result.id}/decision`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });

      if (!response.ok) {
        throw new Error("Failed to update decision");
      }

      const updated = await response.json();
      setResult((prev) => ({ ...prev, decision: updated.decision }));
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingDecision(false);
    }
  };

  const getRiskClass = (risk) =>
    `risk-badge risk-badge-${(risk || "low").toLowerCase()}`;

  const getDecisionClass = (decision) =>
    `decision-badge decision-${(decision || "pending").toLowerCase()}`;

  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <img
            src="/logo/returniq-icon.svg"
            alt="reTurnIQ"
            className="dashboard-brand-icon"
          />
          <span>
            reTurn<span>IQ</span>
          </span>
        </div>

        <nav className="dashboard-nav">
          <a href="/dashboard" className="dashboard-nav-item">
            <span className="dashboard-nav-icon">⌂</span>
            <span>Overview</span>
          </a>

          <a href="/predict" className="dashboard-nav-item active">
            <span className="dashboard-nav-icon">◈</span>
            <span>Predictions</span>
          </a>

          <a href="/dashboard#recent-orders" className="dashboard-nav-item">
            <span className="dashboard-nav-icon">▤</span>
            <span>Orders</span>
          </a>

          <a href="/dashboard#risk-overview" className="dashboard-nav-item">
            <span className="dashboard-nav-icon">◫</span>
            <span>Analytics</span>
          </a>

          <a href="/dashboard#bulk-upload" className="dashboard-nav-item">
            <span className="dashboard-nav-icon">↑</span>
            <span>Bulk Upload</span>
          </a>
        </nav>

        <div className="dashboard-sidebar-bottom">
          <button
            className="dashboard-logout"
            onClick={() => {
              clearSession();
              window.location.href = "/login";
            }}
          >
            <span className="dashboard-nav-icon">↪</span>
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <a href="/dashboard" className="predict-back-link">
            ← Back to Overview
          </a>

          <div className="dashboard-topbar-right">
            <div className="dashboard-user">
              <div className="dashboard-user-avatar">{userInitial}</div>
              <div className="dashboard-user-info">
                <span className="dashboard-user-name">{currentUser.name}</span>
                <span className="dashboard-user-role">{currentUser.email}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="dashboard-content">
          <div className="dashboard-heading">
            <div>
              <p className="dashboard-eyebrow">SINGLE ORDER SCORING</p>
              <h1>Predict Order Return Risk</h1>
              <p className="dashboard-subtitle">
                Enter order details to get an instant risk score, SHAP drivers,
                and a Ship/Hold decision.
              </p>
            </div>

            <div className="predict-presets">
              <button
                type="button"
                className="predict-preset-btn"
                onClick={() => applyPreset("high")}
              >
                Fill High-Risk Example
              </button>
              <button
                type="button"
                className="predict-preset-btn"
                onClick={() => applyPreset("low")}
              >
                Fill Low-Risk Example
              </button>
            </div>
          </div>

          <div className="predict-layout">
            <form className="dashboard-panel predict-form" onSubmit={handleSubmit}>
              <div className="dashboard-panel-header">
                <div>
                  <p className="dashboard-section-eyebrow">ORDER INPUTS</p>
                  <h2>Order & Customer Details</h2>
                </div>
              </div>

              <div className="predict-fields-grid">
                <label className="predict-field">
                  <span>Customer Age</span>
                  <input
                    type="number"
                    name="customer_age"
                    min="18"
                    max="90"
                    value={form.customer_age}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="predict-field">
                  <span>Product Price (₹)</span>
                  <input
                    type="number"
                    name="product_price"
                    min="1"
                    step="0.01"
                    value={form.product_price}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="predict-field">
                  <span>Discount (%)</span>
                  <input
                    type="number"
                    name="discount_percent"
                    min="0"
                    max="100"
                    step="0.1"
                    value={form.discount_percent}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="predict-field">
                  <span>Product Rating (1–5)</span>
                  <input
                    type="number"
                    name="product_rating"
                    min="1"
                    max="5"
                    step="0.1"
                    value={form.product_rating}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="predict-field">
                  <span>Past Purchases</span>
                  <input
                    type="number"
                    name="past_purchase_count"
                    min="0"
                    value={form.past_purchase_count}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="predict-field">
                  <span>Past Return Rate (0–1)</span>
                  <input
                    type="number"
                    name="past_return_rate"
                    min="0"
                    max="1"
                    step="0.01"
                    value={form.past_return_rate}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="predict-field">
                  <span>Delivery Delay (days)</span>
                  <input
                    type="number"
                    name="delivery_delay_days"
                    min="0"
                    step="0.5"
                    value={form.delivery_delay_days}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="predict-field">
                  <span>Session Length (mins)</span>
                  <input
                    type="number"
                    name="session_length_minutes"
                    min="0"
                    step="0.5"
                    value={form.session_length_minutes}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="predict-field">
                  <span>Product Views</span>
                  <input
                    type="number"
                    name="num_product_views"
                    min="1"
                    value={form.num_product_views}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="predict-field">
                  <span>Product Category</span>
                  <select
                    name="product_category"
                    value={form.product_category}
                    onChange={handleChange}
                  >
                    <option value="clothing">Clothing</option>
                    <option value="electronics">Electronics</option>
                    <option value="home">Home</option>
                    <option value="beauty">Beauty</option>
                    <option value="books">Books</option>
                  </select>
                </label>

                <label className="predict-field">
                  <span>Shipping Method</span>
                  <select
                    name="shipping_method"
                    value={form.shipping_method}
                    onChange={handleChange}
                  >
                    <option value="standard">Standard</option>
                    <option value="express">Express</option>
                  </select>
                </label>

                <label className="predict-field">
                  <span>Payment Method</span>
                  <select
                    name="payment_method"
                    value={form.payment_method}
                    onChange={handleChange}
                  >
                    <option value="credit_card">Credit Card</option>
                    <option value="debit_card">Debit Card</option>
                    <option value="paypal">PayPal</option>
                    <option value="apple_pay">Apple Pay</option>
                  </select>
                </label>

                <label className="predict-field">
                  <span>Device Type</span>
                  <select
                    name="device_type"
                    value={form.device_type}
                    onChange={handleChange}
                  >
                    <option value="mobile">Mobile</option>
                    <option value="desktop">Desktop</option>
                    <option value="tablet">Tablet</option>
                  </select>
                </label>

                <label className="predict-field">
                  <span>Coupon Used</span>
                  <select
                    name="used_coupon"
                    value={form.used_coupon}
                    onChange={handleChange}
                  >
                    <option value={1}>Yes</option>
                    <option value={0}>No</option>
                  </select>
                </label>
              </div>

              {error && <p className="csv-error">{error}</p>}

              <div className="predict-submit-row">
                <button
                  type="submit"
                  className="button button--primary predict-submit-btn"
                  disabled={loading}
                >
                  {loading ? "Analyzing..." : "Predict Return Risk →"}
                </button>
              </div>
            </form>

            <div className="dashboard-panel predict-result-panel">
              <div className="dashboard-panel-header">
                <div>
                  <p className="dashboard-section-eyebrow">PREDICTION RESULT</p>
                  <h2>Risk Assessment</h2>
                </div>
                {result?.id && (
                  <span className="section-count-pill">
                    #ORD-{String(result.id).padStart(4, "0")}
                  </span>
                )}
              </div>

              {!result ? (
                <div className="trend-empty-state predict-empty">
                  <div className="trend-empty-icon">◈</div>
                  <strong>Ready to analyze</strong>
                  <p>
                    Fill out the order details or pick a preset, then click
                    Predict Return Risk to see the probability and SHAP drivers.
                  </p>
                </div>
              ) : (
                <div className="predict-result-body">
                  <div className="order-detail-score">
                    <div>
                      <span>Return Probability</span>
                      <strong>{result.return_probability_percent}%</strong>
                    </div>
                    <span className={getRiskClass(result.risk_level)}>
                      {result.risk_level} Risk
                    </span>
                  </div>

                  <div className="predict-result-block">
                    <h3>Seller Decision</h3>
                    <div className="predict-decision-row">
                      <span className={getDecisionClass(result.decision)}>
                        {result.decision || "Pending"}
                      </span>
                      <div className="order-action-group">
                        <button
                          type="button"
                          className={`decision-btn btn-ship ${result.decision === "Ship" ? "active" : ""}`}
                          disabled={updatingDecision}
                          onClick={() => handleDecision("Ship")}
                        >
                          Ship Order
                        </button>
                        <button
                          type="button"
                          className={`decision-btn btn-hold ${result.decision === "Hold" ? "active" : ""}`}
                          disabled={updatingDecision}
                          onClick={() => handleDecision("Hold")}
                        >
                          Hold Order
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="predict-result-block">
                    <h3>Top Model Risk Drivers (SHAP)</h3>
                    <ul className="order-risk-reasons">
                      {result.risk_factors.map((factor, idx) => (
                        <li key={idx}>{factor}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="predict-result-block">
                    <h3>Estimated Return Loss</h3>
                    <div className="order-detail-loss">
                      ₹{result.estimated_return_cost.toFixed(2)}
                    </div>
                    <p className="order-detail-note">
                      Calculated using an assumed return cost of ₹200 per order.
                    </p>
                  </div>

                  <div className="predict-result-block">
                    <h3>Recommended Action</h3>
                    <p className="order-detail-recommendation">
                      {result.recommendation}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Predict;