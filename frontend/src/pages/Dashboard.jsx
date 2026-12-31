import React, { useEffect, useRef, useState } from "react";

import { authFetch, clearSession } from "../services/api";

const HASH_TO_NAV = {
  "recent-orders": "orders",
  "risk-overview": "analytics",
  "bulk-upload": "bulk",
  "overview-top": "overview",
};

function Dashboard() {
  const initialHashRef = useRef(window.location.hash.replace("#", ""));

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [csvFile, setCsvFile] = useState(null);
  const [csvUploading, setCsvUploading] = useState(false);
  const [csvResult, setCsvResult] = useState(null);
  const [csvError, setCsvError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [activeNav, setActiveNav] = useState(() => {
    const hash = window.location.hash.replace("#", "");
    return HASH_TO_NAV[hash] || "overview";
  });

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

  useEffect(() => {
    if (!initialHashRef.current) {
      window.scrollTo(0, 0);
    }
  }, []);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await authFetch(`/orders`);
        if (!response.ok) {
          throw new Error("Failed to fetch orders");
        }
        const data = await response.json();
        setOrders(data);
      } catch (err) {
        setError("Unable to load orders. Please check the backend.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await authFetch(`/analytics`);
        if (!response.ok) {
          throw new Error("Failed to fetch analytics");
        }
        const data = await response.json();
        setAnalytics(data);
      } catch (err) {
        console.error("Analytics error:", err);
      }
    };

    fetchAnalytics();
  }, []);

  useEffect(() => {
    if (!selectedOrder) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setSelectedOrder(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedOrder]);

  useEffect(() => {
    if (loading) return;

    const hash = initialHashRef.current;
    if (!hash) return;

    initialHashRef.current = "";

    const el = document.getElementById(hash);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    window.history.replaceState(null, "", "/dashboard");
  }, [loading]);

  const scrollToSection = (navKey, elementId) => {
    setActiveNav(navKey);
    if (window.location.hash) {
      window.history.replaceState(null, "", "/dashboard");
    }
    if (navKey === "overview") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const getRiskClass = (risk) => {
    return `risk-badge risk-badge-${(risk || "low").toLowerCase()}`;
  };

  const getDecisionClass = (decision) => {
    return `decision-badge decision-${(decision || "pending").toLowerCase()}`;
  };

  const getRecommendation = (risk) => {
    if (risk === "High") {
      return "Hold for review and confirm order details before shipping.";
    }
    if (risk === "Medium") {
      return "Monitor this order and consider proactive return-prevention measures.";
    }
    return "Low risk. Safe to ship normally.";
  };

  const handleDecision = async (orderId, decision) => {
    setUpdatingId(orderId);
    try {
      const response = await authFetch(`/orders/${orderId}/decision`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });

      if (!response.ok) {
        throw new Error("Failed to update decision");
      }

      const updated = await response.json();

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, decision: updated.decision } : order
        )
      );

      setSelectedOrder((prev) =>
        prev && prev.id === orderId
          ? { ...prev, decision: updated.decision }
          : prev
      );
    } catch (err) {
      console.error("Decision update failed:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCSVUpload = async () => {
    if (!csvFile) {
      setCsvError("Please select a CSV file first.");
      return;
    }

    setCsvUploading(true);
    setCsvError("");
    setCsvResult(null);

    const formData = new FormData();
    formData.append("file", csvFile);

    try {
      const response = await authFetch(`/upload-csv`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "CSV upload failed.");
      }

      setCsvResult(data);
      setCsvFile(null);

      const [ordersResponse, analyticsResponse] = await Promise.all([
        authFetch(`/orders`),
        authFetch(`/analytics`),
      ]);

      if (ordersResponse.ok) {
        setOrders(await ordersResponse.json());
      }
      if (analyticsResponse.ok) {
        setAnalytics(await analyticsResponse.json());
      }
    } catch (err) {
      setCsvError(err.message || "Something went wrong.");
    } finally {
      setCsvUploading(false);
    }
  };

  const drivers = [
    {
      label: "High past return rate",
      count: orders.filter((order) => order.past_return_rate >= 0.5).length,
    },
    {
      label: "High discount applied",
      count: orders.filter((order) => order.discount_percent >= 50).length,
    },
    {
      label: "High product views",
      count: orders.filter((order) => order.num_product_views >= 20).length,
    },
    {
      label: "Clothing category",
      count: orders.filter((order) => order.product_category === "clothing").length,
    },
    {
      label: "Coupon used",
      count: orders.filter((order) => order.used_coupon === true).length,
    },
    {
      label: "Express shipping",
      count: orders.filter((order) => order.shipping_method === "express").length,
    },
  ]
    .filter((driver) => driver.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const trendOrders = [...orders].slice(0, 7).reverse();

  const trendPoints = trendOrders.map((order, index) => {
    const score = Number(order.return_probability || 0) * 100;

    const x =
      trendOrders.length === 1
        ? 300
        : 40 + (index * 520) / (trendOrders.length - 1);

    const y = 200 - (score / 100) * 180;

    return {
      x,
      y,
      score,
      id: order.id,
    };
  });

  const trendLine = trendPoints
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const filteredOrders = [...orders]
    .sort((a, b) => b.id - a.id)
    .filter((order) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const orderIdStr = `#ord-${String(order.id).padStart(4, "0")}`;
      return (
        orderIdStr.includes(q) ||
        (order.product_category || "").toLowerCase().includes(q) ||
        (order.risk_level || "").toLowerCase().includes(q) ||
        (order.decision || "pending").toLowerCase().includes(q)
      );
    });

  const userInitial = (currentUser.name || "U").charAt(0).toUpperCase();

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
          <button
            type="button"
            className={`dashboard-nav-item ${activeNav === "overview" ? "active" : ""}`}
            onClick={() => scrollToSection("overview", "overview-top")}
          >
            <span className="dashboard-nav-icon">⌂</span>
            <span>Overview</span>
          </button>

          <a href="/predict" className="dashboard-nav-item">
            <span className="dashboard-nav-icon">◈</span>
            <span>Predictions</span>
          </a>

          <button
            type="button"
            className={`dashboard-nav-item ${activeNav === "orders" ? "active" : ""}`}
            onClick={() => scrollToSection("orders", "recent-orders")}
          >
            <span className="dashboard-nav-icon">▤</span>
            <span>Orders</span>
          </button>

          <button
            type="button"
            className={`dashboard-nav-item ${activeNav === "analytics" ? "active" : ""}`}
            onClick={() => scrollToSection("analytics", "risk-overview")}
          >
            <span className="dashboard-nav-icon">◫</span>
            <span>Analytics</span>
          </button>

          <button
            type="button"
            className={`dashboard-nav-item ${activeNav === "bulk" ? "active" : ""}`}
            onClick={() => scrollToSection("bulk", "bulk-upload")}
          >
            <span className="dashboard-nav-icon">↑</span>
            <span>Bulk Upload</span>
          </button>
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
          <div className="dashboard-search">
            <span className="dashboard-search-icon">⌕</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  scrollToSection("orders", "recent-orders");
                }
              }}
              placeholder="Search Order ID, category, risk, or decision..."
            />
            {searchQuery && (
              <button
                type="button"
                className="dashboard-search-clear"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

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

        <main className="dashboard-content" id="overview-top">
          <div className="dashboard-heading">
            <div>
              <p className="dashboard-eyebrow">RETURN INTELLIGENCE</p>
              <h1>Return Intelligence Overview</h1>
              <p className="dashboard-subtitle">
                Understand return risk before it becomes a cost.
              </p>
            </div>
          </div>

          <div className="dashboard-kpi-grid">
            <div className="dashboard-kpi-card kpi-accent-emerald">
              <div className="dashboard-kpi-top">
                <span className="dashboard-kpi-label">Total Orders</span>
                <span className="dashboard-kpi-icon">📦</span>
              </div>

              <div className="dashboard-kpi-value">
                {analytics ? analytics.total_orders : "Loading..."}
              </div>

              <div className="dashboard-kpi-meta">Total processed orders</div>
            </div>

            <div className="dashboard-kpi-card kpi-accent-amber">
              <div className="dashboard-kpi-top">
                <span className="dashboard-kpi-label">At-Risk Orders</span>
                <span className="dashboard-kpi-icon">⚠</span>
              </div>

              <div className="dashboard-kpi-value">
                {analytics
                  ? analytics.high_risk_orders + analytics.medium_risk_orders
                  : "Loading..."}
              </div>

              <div className="dashboard-kpi-meta">
                Orders requiring attention
              </div>
            </div>

            <div className="dashboard-kpi-card kpi-accent-teal">
              <div className="dashboard-kpi-top">
                <span className="dashboard-kpi-label">
                  Predicted Return Rate
                </span>
                <span className="dashboard-kpi-icon">%</span>
              </div>

              <div className="dashboard-kpi-value">
                {analytics
                  ? `${analytics.average_return_probability.toFixed(2)}%`
                  : "Loading..."}
              </div>

              <div className="dashboard-kpi-meta">
                Average predicted return probability
              </div>
            </div>

            <div className="dashboard-kpi-card kpi-accent-rose">
              <div className="dashboard-kpi-top">
                <span className="dashboard-kpi-label">
                  Estimated Return Cost
                </span>
                <span className="dashboard-kpi-icon">₹</span>
              </div>

              <div className="dashboard-kpi-value">
                {analytics
                  ? `₹${analytics.estimated_total_return_cost.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`
                  : "Loading..."}
              </div>

              <div className="dashboard-kpi-meta">
                Potential financial impact
              </div>
            </div>
          </div>

          <div className="dashboard-risk-overview" id="risk-overview">
            <div className="dashboard-panel dashboard-trend-panel">
              <div className="dashboard-panel-header">
                <div>
                  <p className="dashboard-section-eyebrow">ANALYTICS</p>
                  <h2>Recent Order Risk Scores</h2>
                  <p>Return risk across your latest 7 orders</p>
                </div>
                <span className="dashboard-panel-period">Latest 7 Orders</span>
              </div>

              {loading ? (
                <div className="trend-empty-state">
                  Loading order risk data...
                </div>
              ) : trendPoints.length === 0 ? (
                <div className="trend-empty-state">
                  No orders available to display.
                </div>
              ) : (
                <div className="dashboard-chart trend-chart">
                  <div className="chart-y-axis">
                    <span>100%</span>
                    <span>75%</span>
                    <span>50%</span>
                    <span>25%</span>
                    <span>0%</span>
                  </div>

                  <div className="chart-area">
                    {[0, 1, 2, 3, 4].map((line) => (
                      <div className="chart-grid-line" key={line}></div>
                    ))}

                    <svg
                      viewBox="0 0 600 220"
                      preserveAspectRatio="none"
                      className="trend-svg"
                    >
                      <polyline
                        points={trendLine}
                        fill="none"
                        stroke="#176b4d"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {trendPoints.map((point) => (
                        <circle
                          key={point.id}
                          cx={point.x}
                          cy={point.y}
                          r="5"
                          fill="#176b4d"
                          stroke="white"
                          strokeWidth="2"
                        />
                      ))}
                    </svg>

                    <div className="chart-x-axis">
                      {trendPoints.map((point) => (
                        <span key={point.id}>#{point.id}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="dashboard-panel dashboard-distribution-panel">
              <div className="dashboard-panel-header">
                <div>
                  <p className="dashboard-section-eyebrow">BREAKDOWN</p>
                  <h2>Risk Distribution</h2>
                  <p>Current order risk levels</p>
                </div>
              </div>

              {analytics ? (
                <div className="risk-distribution">
                  <div
                    className="risk-donut"
                    style={{
                      background: `conic-gradient(
                        #247a54 0% ${analytics.total_orders ? (analytics.low_risk_orders / analytics.total_orders) * 100 : 0}%,
                        #b7791f ${analytics.total_orders ? (analytics.low_risk_orders / analytics.total_orders) * 100 : 0}% ${analytics.total_orders ? ((analytics.low_risk_orders + analytics.medium_risk_orders) / analytics.total_orders) * 100 : 0}%,
                        #c53030 ${analytics.total_orders ? ((analytics.low_risk_orders + analytics.medium_risk_orders) / analytics.total_orders) * 100 : 0}% 100%
                      )`,
                    }}
                  >
                    <div className="risk-donut-inner">
                      <strong>{analytics.total_orders}</strong>
                      <span>Orders</span>
                    </div>
                  </div>

                  <div className="risk-legend">
                    <div className="risk-legend-item">
                      <div>
                        <span className="risk-dot risk-dot-low"></span>
                        <span>Low Risk</span>
                      </div>
                      <strong>
                        {analytics.total_orders
                          ? `${((analytics.low_risk_orders / analytics.total_orders) * 100).toFixed(1)}%`
                          : "0%"}
                      </strong>
                    </div>

                    <div className="risk-legend-item">
                      <div>
                        <span className="risk-dot risk-dot-medium"></span>
                        <span>Medium Risk</span>
                      </div>
                      <strong>
                        {analytics.total_orders
                          ? `${((analytics.medium_risk_orders / analytics.total_orders) * 100).toFixed(1)}%`
                          : "0%"}
                      </strong>
                    </div>

                    <div className="risk-legend-item">
                      <div>
                        <span className="risk-dot risk-dot-high"></span>
                        <span>High Risk</span>
                      </div>
                      <strong>
                        {analytics.total_orders
                          ? `${((analytics.high_risk_orders / analytics.total_orders) * 100).toFixed(1)}%`
                          : "0%"}
                      </strong>
                    </div>
                  </div>
                </div>
              ) : (
                <p>Loading risk distribution...</p>
              )}
            </div>
          </div>

          <section className="dashboard-orders-panel" id="recent-orders">
            <div className="dashboard-orders-header">
              <div>
                <p className="dashboard-section-eyebrow">ORDER INTELLIGENCE</p>
                <h2>Recent Orders</h2>
                <p>
                  Review predicted return probability and decide whether to Ship
                  or Hold each order.
                </p>
              </div>
              <span className="section-count-pill">
                Showing {Math.min(filteredOrders.length, 15)} of {filteredOrders.length}
              </span>
            </div>

            <div className="dashboard-orders-table">
              <div className="dashboard-order-row dashboard-order-header">
                <span>Order ID</span>
                <span>Category</span>
                <span>Risk</span>
                <span>Probability</span>
                <span>Decision</span>
                <span>Actions</span>
              </div>

              {loading && <p className="orders-message">Loading orders...</p>}

              {!loading && error && (
                <p className="orders-message orders-error">{error}</p>
              )}

              {!loading && !error && filteredOrders.length === 0 && (
                <p className="orders-message">
                  No matching orders found. Make a prediction or upload the
                  sample CSV to add orders.
                </p>
              )}

              {!loading &&
                !error &&
                filteredOrders.slice(0, 15).map((order) => (
                  <div className="dashboard-order-row" key={order.id}>
                    <div className="dashboard-order-id">
                      #ORD-{String(order.id).padStart(4, "0")}
                    </div>

                    <div className="dashboard-product">
                      {order.product_category || "—"}
                    </div>

                    <div>
                      <span className={getRiskClass(order.risk_level)}>
                        {order.risk_level}
                      </span>
                    </div>

                    <div className="dashboard-probability">
                      <strong>
                        {(order.return_probability * 100).toFixed(1)}%
                      </strong>
                    </div>

                    <div>
                      <span className={getDecisionClass(order.decision)}>
                        {order.decision || "Pending"}
                      </span>
                    </div>

                    <div className="order-action-group">
                      <button
                        className={`decision-btn btn-ship ${order.decision === "Ship" ? "active" : ""}`}
                        disabled={updatingId === order.id}
                        onClick={() => handleDecision(order.id, "Ship")}
                      >
                        Ship
                      </button>
                      <button
                        className={`decision-btn btn-hold ${order.decision === "Hold" ? "active" : ""}`}
                        disabled={updatingId === order.id}
                        onClick={() => handleDecision(order.id, "Hold")}
                      >
                        Hold
                      </button>
                      <button
                        className="dashboard-order-action"
                        onClick={() => setSelectedOrder(order)}
                      >
                        View →
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </section>

          {selectedOrder && (
            <div
              className="order-detail-overlay"
              onClick={() => setSelectedOrder(null)}
            >
              <div
                className="order-detail-panel"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="order-detail-header">
                  <div>
                    <p className="dashboard-section-eyebrow">ORDER DETAILS</p>
                    <h2>#ORD-{String(selectedOrder.id).padStart(4, "0")}</h2>
                  </div>

                  <button
                    className="order-detail-close"
                    onClick={() => setSelectedOrder(null)}
                  >
                    ×
                  </button>
                </div>

                <div className="order-detail-score">
                  <div>
                    <span>Return Probability</span>
                    <strong>
                      {(selectedOrder.return_probability * 100).toFixed(1)}%
                    </strong>
                  </div>

                  <span className={getRiskClass(selectedOrder.risk_level)}>
                    {selectedOrder.risk_level} Risk
                  </span>
                </div>

                <div className="order-detail-section">
                  <h3>Seller Decision</h3>
                  <div className="detail-decision-row">
                    <span className={getDecisionClass(selectedOrder.decision)}>
                      {selectedOrder.decision || "Pending"}
                    </span>
                    <div className="order-action-group">
                      <button
                        className={`decision-btn btn-ship ${selectedOrder.decision === "Ship" ? "active" : ""}`}
                        disabled={updatingId === selectedOrder.id}
                        onClick={() => handleDecision(selectedOrder.id, "Ship")}
                      >
                        Ship Order
                      </button>
                      <button
                        className={`decision-btn btn-hold ${selectedOrder.decision === "Hold" ? "active" : ""}`}
                        disabled={updatingId === selectedOrder.id}
                        onClick={() => handleDecision(selectedOrder.id, "Hold")}
                      >
                        Hold Order
                      </button>
                    </div>
                  </div>
                </div>

                <div className="order-detail-section">
                  <h3>Order Information</h3>

                  <div className="order-detail-grid">
                    <div>
                      <span>Product Category</span>
                      <strong>{selectedOrder.product_category || "—"}</strong>
                    </div>

                    <div>
                      <span>Product Price</span>
                      <strong>₹{selectedOrder.product_price}</strong>
                    </div>

                    <div>
                      <span>Payment Method</span>
                      <strong>{selectedOrder.payment_method || "—"}</strong>
                    </div>

                    <div>
                      <span>Shipping Method</span>
                      <strong>{selectedOrder.shipping_method || "—"}</strong>
                    </div>
                  </div>
                </div>

                <div className="order-detail-section">
                  <h3>Top Model Risk Drivers (SHAP)</h3>

                  <ul className="order-risk-reasons">
                    {selectedOrder.risk_factors &&
                    selectedOrder.risk_factors.length > 0 ? (
                      selectedOrder.risk_factors.map((reason, index) => (
                        <li key={index}>{reason}</li>
                      ))
                    ) : (
                      <li>
                        SHAP factors not recorded for this older order. Run a
                        new prediction to view model contributions.
                      </li>
                    )}
                  </ul>
                </div>

                <div className="order-detail-section">
                  <h3>Estimated Return Loss</h3>

                  <div className="order-detail-loss">
                    ₹{(selectedOrder.return_probability * 200).toFixed(2)}
                  </div>

                  <p className="order-detail-note">
                    Estimated using an assumed return cost of ₹200 per order.
                  </p>
                </div>

                <div className="order-detail-section">
                  <h3>Recommended Action</h3>

                  <p className="order-detail-recommendation">
                    {getRecommendation(selectedOrder.risk_level)}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="dashboard-intelligence-grid">
            <section className="dashboard-panel dashboard-drivers-panel">
              <div className="dashboard-insight-header">
                <div>
                  <p className="dashboard-section-eyebrow">EXPLAIN THE RISK</p>
                  <h2>Top Return Risk Drivers</h2>
                  <p>Common risk signals found in your orders.</p>
                </div>
              </div>

              <div className="risk-drivers-list">
                {drivers.map((driver) => {
                  const percentage =
                    orders.length > 0
                      ? (driver.count / orders.length) * 100
                      : 0;

                  return (
                    <div className="risk-driver" key={driver.label}>
                      <div className="risk-driver-info">
                        <span>{driver.label}</span>
                        <strong>{percentage.toFixed(1)}%</strong>
                      </div>

                      <div className="risk-driver-bar">
                        <span style={{ width: `${percentage}%` }}></span>
                      </div>
                    </div>
                  );
                })}

                {loading ? (
                  <p className="risk-drivers-empty">Loading risk signals...</p>
                ) : orders.length === 0 ? (
                  <p className="risk-drivers-empty">
                    No order data available yet. Add orders to see risk signals.
                  </p>
                ) : drivers.length === 0 ? (
                  <p className="risk-drivers-empty">
                    No major risk signals detected in current orders.
                  </p>
                ) : null}
              </div>
            </section>

            <section className="dashboard-panel dashboard-actions-panel">
              <div className="dashboard-insight-header">
                <div>
                  <p className="dashboard-section-eyebrow">TAKE ACTION</p>
                  <h2>Recommended Actions</h2>
                  <p>Actions based on current return risk.</p>
                </div>
              </div>

              <div className="dashboard-actions-list">
                <div className="dashboard-action-item">
                  <div className="dashboard-action-icon">!</div>

                  <div className="dashboard-action-content">
                    <strong>Review high-risk orders</strong>
                    <span>
                      {analytics
                        ? `${analytics.high_risk_orders} orders have a return probability above 60%.`
                        : "Loading order data..."}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      const highRiskOrder = orders.find(
                        (order) => order.risk_level === "High"
                      );
                      if (highRiskOrder) {
                        setSelectedOrder(highRiskOrder);
                      }
                    }}
                    disabled={!orders.some((order) => order.risk_level === "High")}
                  >
                    Review →
                  </button>
                </div>

                <div className="dashboard-action-item">
                  <div className="dashboard-action-icon">◇</div>

                  <div className="dashboard-action-content">
                    <strong>Monitor medium-risk orders</strong>
                    <span>
                      {analytics
                        ? `${analytics.medium_risk_orders} orders need proactive monitoring.`
                        : "Loading order data..."}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      const mediumRiskOrder = orders.find(
                        (order) => order.risk_level === "Medium"
                      );
                      if (mediumRiskOrder) {
                        setSelectedOrder(mediumRiskOrder);
                      }
                    }}
                    disabled={
                      !orders.some((order) => order.risk_level === "Medium")
                    }
                  >
                    View →
                  </button>
                </div>

                <div className="dashboard-action-item">
                  <div className="dashboard-action-icon">₹</div>

                  <div className="dashboard-action-content">
                    <strong>Prioritize costly returns</strong>
                    <span>
                      {analytics
                        ? `Estimated financial impact: ₹${analytics.estimated_total_return_cost.toFixed(2)}.`
                        : "Loading financial data..."}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      if (orders.length > 0) {
                        const highestRiskOrder = [...orders].sort(
                          (a, b) => b.return_probability - a.return_probability
                        )[0];
                        setSelectedOrder(highestRiskOrder);
                      }
                    }}
                    disabled={orders.length === 0}
                  >
                    View →
                  </button>
                </div>
              </div>
            </section>
          </div>

          <section className="dashboard-panel dashboard-csv-panel" id="bulk-upload">
            <div className="dashboard-insight-header">
              <div>
                <p className="dashboard-section-eyebrow">BULK ANALYSIS</p>
                <h2>Upload Orders CSV</h2>
                <p>
                  Upload multiple orders and analyze their return risk in one
                  go.
                </p>
              </div>

              <a
                href="/sample_orders.csv"
                download="sample_orders.csv"
                className="csv-sample-button"
              >
                ↓ Download Sample CSV
              </a>
            </div>

            <div className="csv-upload-area">
              <div className="csv-upload-icon">↑</div>
              <h3>Upload your order data</h3>
              <p>Select a CSV file containing your order details.</p>

              <input
                type="file"
                accept=".csv,text/csv"
                onChange={(e) => {
                  setCsvFile(e.target.files[0] || null);
                  setCsvError("");
                  setCsvResult(null);
                }}
              />

              {csvFile && (
                <p className="csv-selected-file">Selected: {csvFile.name}</p>
              )}

              <button
                className="csv-upload-button"
                onClick={handleCSVUpload}
                disabled={!csvFile || csvUploading}
              >
                {csvUploading ? "Processing..." : "Upload & Analyze"}
              </button>

              {csvError && <p className="csv-error">{csvError}</p>}
            </div>

            {csvResult && (
              <div className="csv-results">
                <h3>Upload Results</h3>

                <div className="csv-summary-grid">
                  <div>
                    <strong>{csvResult.total_rows}</strong>
                    <span>Total Rows</span>
                  </div>

                  <div>
                    <strong>{csvResult.successful_predictions}</strong>
                    <span>Successful</span>
                  </div>

                  <div>
                    <strong>{csvResult.failed_rows}</strong>
                    <span>Failed</span>
                  </div>
                </div>

                {csvResult.results.length > 0 && (
                  <div className="csv-results-table">
                    <h3>Prediction Details</h3>

                    <div className="csv-table-header">
                      <span>CSV Row</span>
                      <span>Risk Score</span>
                      <span>Risk Level</span>
                      <span>Estimated Cost</span>
                    </div>

                    {csvResult.results.map((item) => (
                      <div className="csv-result-card" key={item.row}>
                        <div className="csv-table-row">
                          <span>Row {item.row}</span>

                          <span>
                            <strong>
                              {item.prediction.return_probability_percent}%
                            </strong>
                          </span>

                          <div>
                            <span
                              className={getRiskClass(item.prediction.risk_level)}
                            >
                              {item.prediction.risk_level}
                            </span>
                          </div>

                          <span>
                            <strong>
                              ₹{item.prediction.estimated_return_cost.toFixed(2)}
                            </strong>
                          </span>
                        </div>

                        <div className="csv-result-details">
                          <div>
                            <strong>Top Model Risk Factors (SHAP)</strong>

                            <ul>
                              {item.prediction.risk_factors.map(
                                (factor, index) => (
                                  <li key={index}>{factor}</li>
                                )
                              )}
                            </ul>
                          </div>

                          <div>
                            <strong>Recommended Action</strong>
                            <p>{item.prediction.recommendation}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {csvResult.failed_rows > 0 && (
                  <div className="csv-failed-rows">
                    <h3>Failed Rows</h3>

                    {csvResult.errors.map((item) => (
                      <p key={item.row}>
                        Row {item.row}: {item.error}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;