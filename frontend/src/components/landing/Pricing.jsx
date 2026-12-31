import Button from "../common/Button";

const plans = [
  {
    name: "Starter",
    label: "FOR SMALL TEAMS",
    price: "Free",
    description:
      "Get started with the essentials for understanding and prioritizing return risk.",
    features: [
      "Return-risk prediction",
      "Basic risk signals",
      "Order-level insights",
      "Basic return analytics",
      "Limited prediction usage",
    ],
    button: "Get started",
    featured: false,
  },

  {
    name: "Growth",
    label: "MOST COMPLETE",
    price: "₹2,999",
    period: "/ month",
    description:
      "Go deeper with customer intelligence, financial impact and actionable recommendations.",
    features: [
      "Everything in Starter",
      "Advanced return analytics",
      "Customer-level intelligence",
      "Return cost estimation",
      "Explainable risk signals",
      "AI-assisted recommendations",
      "Higher prediction usage",
    ],
    button: "Try reTurnIQ",
    featured: true,
  },

  {
    name: "Enterprise",
    label: "FOR SCALING OPERATIONS",
    price: "Custom",
    description:
      "Tailored return intelligence for larger teams, operational workflows and custom needs.",
    features: [
      "Everything in Growth",
      "Custom usage limits",
      "Business-specific configuration",
      "Custom integration support",
      "Deployment assistance",
      "Team & operational support",
    ],
    button: "Contact us",
    featured: false,
  },
];

function Pricing() {
  return (
    <section className="pricing-section" id="pricing">
      <div className="section-container">

        {/* ---------- HEADER ---------- */}

        <div className="pricing-heading">
          <div>
            <span className="eyebrow">PRICING</span>

            <h2>
              Intelligence that
              <br />
              <span>scales with you.</span>
            </h2>
          </div>

          <p>
            Start with the essentials and unlock deeper return intelligence
            as your business and return operations grow.
          </p>
        </div>

        <p className="pricing-note">
          Illustrative plans for demonstration.
        </p>


        {/* ---------- PLANS ---------- */}

        <div className="pricing-grid">
          {plans.map((plan) => (
            <article
              className={`pricing-card ${
                plan.featured ? "pricing-card--featured" : ""
              }`}
              key={plan.name}
            >

              {/* Card top */}

              <div className="pricing-card-top">
                <div>
                  <span className="pricing-plan-label">
                    {plan.label}
                  </span>

                  <h3>{plan.name}</h3>
                </div>

                {plan.featured && (
                  <span className="pricing-featured-badge">
                    Recommended
                  </span>
                )}
              </div>


              {/* Price */}

              <div className="pricing-price">
                <strong>{plan.price}</strong>

                {plan.period && (
                  <span>{plan.period}</span>
                )}
              </div>


              {/* Description */}

              <p className="pricing-description">
                {plan.description}
              </p>


              {/* CTA */}

              <div className="pricing-button">
                <Button
                  href="/login"
                  variant={plan.featured ? "primary" : "secondary"}
                >
                  {plan.button} <span>→</span>
                </Button>
              </div>


              {/* Divider */}

              <div className="pricing-divider" />


              {/* Features */}

              <div className="pricing-features">
                <span className="pricing-features-title">
                  INCLUDES
                </span>

                <ul>
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <span className="pricing-check">✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </article>
          ))}
        </div>

      </div>
    </section>
  );
}

export default Pricing;