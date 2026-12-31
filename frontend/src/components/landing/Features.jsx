function RiskVisual() {
  return (
    <div className="feature-visual risk-visual">
      <div className="visual-head">
        <div>
          <span className="visual-label">RETURN PROBABILITY</span>
          <strong className="big-value">37.53%</strong>
        </div>

        <span className="risk-badge medium">MEDIUM</span>
      </div>

      <div className="probability-bar">
        <span></span>
      </div>

      <div className="visual-meta">
        <span>Model confidence</span>
        <b>91%</b>
      </div>

      <div className="risk-indicator">
        <span></span>
        Medium return risk detected
      </div>
    </div>
  );
}


function SignalsVisual() {
  return (
    <div className="feature-visual signals-visual">
      <div className="visual-label">WHY THIS ORDER IS RISKY</div>

      <div className="signal-list">
        <div className="signal-item">
          <div>
            <span>Return frequency</span>
            <small>Customer behaviour</small>
          </div>
          <b className="signal-high">High</b>
        </div>

        <div className="signal-item">
          <div>
            <span>Order value</span>
            <small>₹8.4K order</small>
          </div>
          <b className="signal-elevated">Elevated</b>
        </div>

        <div className="signal-item">
          <div>
            <span>Delivery delay</span>
            <small>Fulfilment signal</small>
          </div>
          <b className="signal-normal">Normal</b>
        </div>
      </div>

      <div className="signal-summary">
        <span>Signals contributing to risk</span>
        <b>2 / 3</b>
      </div>
    </div>
  );
}


function CustomerVisual() {
  return (
    <div className="feature-visual customer-visual">
      <div className="customer-top">
        <div>
          <span className="visual-label">CUSTOMER PROFILE</span>

          <div className="customer-name">
            <span className="avatar">C</span>

            <div>
              <strong>Customer #2841</strong>
              <small>Active customer</small>
            </div>
          </div>
        </div>

        <span className="status-dot">ACTIVE</span>
      </div>

      <div className="customer-stats">
        <div>
          <strong>12</strong>
          <span>Total orders</span>
        </div>

        <div>
          <strong>25%</strong>
          <span>Return rate</span>
        </div>

        <div>
          <strong>₹8.4K</strong>
          <span>Avg. order value</span>
        </div>
      </div>

      <div className="customer-insight">
        <span>AI insight</span>
        <p>Higher return behaviour than average.</p>
      </div>
    </div>
  );
}


function CostVisual() {
  return (
    <div className="feature-visual cost-visual">
      <div className="cost-top">
        <span className="visual-label">ESTIMATED RETURN COST</span>
        <span className="cost-arrow">↗</span>
      </div>

      <strong className="cost-value">₹75.06</strong>

      <p>Estimated reverse-logistics cost for this order.</p>

      <div className="cost-breakdown">
        <div>
          <span>Return probability</span>
          <b>37.53%</b>
        </div>

        <div>
          <span>Potential order impact</span>
          <b>₹2,499</b>
        </div>
      </div>
    </div>
  );
}


function AnalyticsVisual() {
  return (
    <div className="feature-visual analytics-visual">
      <div className="analytics-top">
        <div>
          <span className="visual-label">RETURN TREND</span>
          <strong>8.4%</strong>
        </div>

        <span className="analytics-period">Last 30 days</span>
      </div>

      <div className="analytics-chart">
        <div className="chart-grid grid-one"></div>
        <div className="chart-grid grid-two"></div>
        <div className="chart-grid grid-three"></div>

        <div className="chart-line">
          <span className="chart-point point-one"></span>
          <span className="chart-point point-two"></span>
          <span className="chart-point point-three"></span>
          <span className="chart-point point-four"></span>
          <span className="chart-point point-five"></span>
        </div>
      </div>

      <div className="analytics-footer">
        <span>Return rate</span>
        <b>↓ 8.4%</b>
      </div>
    </div>
  );
}


function RecommendationVisual() {
  return (
    <div className="feature-visual recommendation-visual">
      <div className="recommendation-top">
        <span className="visual-label">AI RECOMMENDATION</span>
        <span className="ai-badge">AI</span>
      </div>

      <div className="recommendation-status">
        <span></span>
        READY FOR ACTION
      </div>

      <h4>Review this order</h4>

      <p>
        High return risk detected from multiple customer and order signals.
      </p>

      <div className="recommendation-action">
        <span>Prioritize intervention</span>
        <b>→</b>
      </div>
    </div>
  );
}


const features = [
  {
    number: "01",
    title: "Predictive Return Risk",
    description:
      "Identify potentially high-risk orders before they become costly reverse-logistics events.",
    visual: <RiskVisual />,
  },
  {
    number: "02",
    title: "Explainable Risk Signals",
    description:
      "See which behavioural and order signals are contributing to the predicted return risk.",
    visual: <SignalsVisual />,
  },
  {
    number: "03",
    title: "Customer Intelligence",
    description:
      "Turn past purchase and return behaviour into useful customer-level risk context.",
    visual: <CustomerVisual />,
  },
  {
    number: "04",
    title: "Return Cost Estimation",
    description:
      "Translate return probability into an estimated financial impact for the business.",
    visual: <CostVisual />,
  },
  {
    number: "05",
    title: "Business Analytics",
    description:
      "Explore return patterns across products, discounts, ratings and customer behaviour.",
    visual: <AnalyticsVisual />,
  },
  {
    number: "06",
    title: "Actionable Recommendations",
    description:
      "Move from prediction to decision with recommendations based on the identified risk.",
    visual: <RecommendationVisual />,
  },
];


function Features() {
  return (
    <section className="features-section" id="features">
      <div className="section-container">

        <div className="section-heading">
          <span className="eyebrow">RETURN INTELLIGENCE</span>

          <h2>
  Know the risk.
  <br />
  <span>Understand the why.</span>
</h2>

          <p>
            reTurnIQ turns order and customer signals into decisions
            businesses can actually act on.
          </p>
        </div>


        <div className="features-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.number}>

              <div className="feature-card-top">
                <span className="feature-number">
                  {feature.number}
                </span>

                <span className="feature-arrow">
                  ↗
                </span>
              </div>


              {feature.visual}


              <div className="feature-content">
                <h3>{feature.title}</h3>

                <p>{feature.description}</p>
              </div>

            </article>
          ))}
        </div>

      </div>
    </section>
  );
}

export default Features;