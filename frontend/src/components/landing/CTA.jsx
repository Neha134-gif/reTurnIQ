import React from "react";

const CTA = () => {
  return (
    <section className="final-cta-section">
      <div className="final-cta-container">

        <span className="final-cta-eyebrow">
          RETURN INTELLIGENCE
        </span>

        <h2>
          Make every return
          <br />
          <span>a smarter decision.</span>
        </h2>

        <p>
          Predict return risk before it becomes a cost.
          Give your team the intelligence to act earlier.
        </p>

        <div className="final-cta-actions">
          <a href="/login" className="button final-cta-button">
            Try reTurnIQ <span>→</span>
          </a>

          <a
            href="#how-it-works"
            className="final-cta-secondary"
          >
            See how it works
          </a>
        </div>

      </div>
    </section>
  );
};

export default CTA;