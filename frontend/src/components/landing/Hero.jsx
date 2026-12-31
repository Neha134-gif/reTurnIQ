import Button from "../common/Button";

function Hero() {
  return (
    <section className="hero" id="home">
      <div className="container hero-inner">

        {/* Left side */}
        <div className="hero-content">
<div className="hero-intelligence-badge">
  <span className="hero-intelligence-dot"></span>
  Return intelligence, made actionable
</div>
          <h1>
            Predict returns.
            <br />
            <span>Protect revenue.</span>
          </h1>

          <p className="hero-description">
            reTurnIQ identifies potentially high-risk returns before
            they become costly reverse-logistics events.
          </p>

          <div className="hero-actions">
            <Button href="/login">
              Try reTurnIQ <span>→</span>
            </Button>

            <Button href="#how-it-works" variant="secondary">
              See how it works
            </Button>
          </div>

          <p className="hero-note">
            Machine learning for smarter return decisions
          </p>
        </div>

        {/* Right side — product preview */}
        <div className="hero-preview">
          <div className="prediction-card">

            <div className="prediction-header">
              <div>
                <span className="prediction-label">
                  Return risk
                </span>

                <span className="prediction-order">
                  Order #RT-1024
                </span>
              </div>

              <span className="prediction-status">
                ANALYZED
              </span>
            </div>

            <div className="prediction-score">
              <div>
                <span className="score-value">
                  37.53%
                </span>

                <span className="score-label">
                  Return probability
                </span>
              </div>

              <span className="risk-badge risk-badge--medium">
                Medium risk
              </span>
            </div>

            <div className="prediction-divider" />

            <div className="prediction-section">
              <span className="prediction-section-title">
                Risk signals
              </span>

              <div className="risk-signal">
                <span>Return frequency</span>
                <strong>High</strong>
              </div>

              <div className="risk-signal">
                <span>Order value</span>
                <strong>Elevated</strong>
              </div>

              <div className="risk-signal">
                <span>Delivery delay</span>
                <strong>Normal</strong>
              </div>
            </div>

            <div className="prediction-impact">
              <div>
                <span>Estimated return cost</span>
                <strong>₹75.06</strong>
              </div>

              <span className="impact-arrow">↗</span>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}

export default Hero;