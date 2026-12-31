import React from "react";

function Preview() {
  return (
    <section className="preview-section" id="preview">
      <div className="preview-container">

        {/* ---------- HEADER ---------- */}

        <div className="preview-header">
          <span className="preview-eyebrow">
            SEE IT IN ACTION
          </span>

          <h2>
            Turn return risk
            <br />
            <span>into a clear decision.</span>
          </h2>

          <p>
            reTurnIQ brings prediction, risk signals and recommended
            actions together in one simple view.
          </p>
        </div>


        {/* ---------- PRODUCT PREVIEW ---------- */}

        <div className="preview-window">

          {/* Browser top */}

          <div className="preview-window-top">

            <div className="preview-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>

            <span className="preview-url">
              reTurnIQ / return-intelligence
            </span>

            <span className="preview-live">
              LIVE
            </span>

          </div>


          {/* Dashboard */}

          <div className="preview-dashboard">

            {/* Dashboard header */}

            <div className="preview-dashboard-header">

              <div>
                <span className="preview-small-label">
                  RETURN INTELLIGENCE
                </span>

                <h3>
                  Order #RT-1024
                </h3>
              </div>

              <span className="preview-status">
                ANALYZED
              </span>

            </div>


            {/* Main grid */}

            <div className="preview-grid">

              {/* Risk card */}

              <div className="preview-risk-card">

                <span className="preview-small-label">
                  RETURN PROBABILITY
                </span>

                <div className="preview-risk-value">
                  37.53%
                </div>

                <div className="preview-progress">
                  <span></span>
                </div>

                <div className="preview-risk-footer">
                  <span>Risk level</span>
                  <strong>Medium</strong>
                </div>

              </div>


              {/* Signals */}

              <div className="preview-signals-card">

                <span className="preview-small-label">
                  RISK SIGNALS
                </span>

                <div className="preview-signal">
                  <span>Return frequency</span>
                  <strong>High</strong>
                </div>

                <div className="preview-signal">
                  <span>Order value</span>
                  <strong>Elevated</strong>
                </div>

                <div className="preview-signal">
                  <span>Delivery delay</span>
                  <strong>Normal</strong>
                </div>

              </div>


              {/* Recommendation */}

              <div className="preview-action-card">

                <div>
                  <span className="preview-small-label">
                    RECOMMENDED ACTION
                  </span>

                  <strong>
                    Review before fulfilment
                  </strong>
                </div>

                <span className="preview-arrow">
                  →
                </span>

              </div>


              {/* Cost */}

              <div className="preview-cost-card">

                <div>
                  <span className="preview-small-label">
                    ESTIMATED RETURN COST
                  </span>

                  <strong>
                    ₹75.06
                  </strong>
                </div>

                <span className="preview-cost-arrow">
                  ↗
                </span>

              </div>

            </div>

          </div>

        </div>


        {/* ---------- BOTTOM POINTS ---------- */}

        <div className="preview-points">

          <div>
            <strong>Predict</strong>
            <span>Identify high-risk orders early.</span>
          </div>

          <div>
            <strong>Explain</strong>
            <span>Understand what drives return risk.</span>
          </div>

          <div>
            <strong>Act</strong>
            <span>Make smarter decisions before fulfilment.</span>
          </div>

        </div>

      </div>
    </section>
  );
}

export default Preview;