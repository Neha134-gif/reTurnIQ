function PredictionDashboard() {
  return (
    <div className="how-dashboard">
      <div className="dashboard-top">
        <div className="browser-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>

        <span>reTurnIQ / prediction</span>

        <b>LIVE</b>
      </div>

      <div className="dashboard-body">
        <div className="dashboard-heading">
          <div>
            <span className="visual-label">RETURN INTELLIGENCE</span>
            <h3>Order #RT-1024</h3>
          </div>

          <span className="analyzed-badge">ANALYZED</span>
        </div>

        <div className="prediction-box">
          <span className="visual-label">RETURN PROBABILITY</span>

          <strong>37.53%</strong>

          <div className="prediction-progress">
            <span></span>
          </div>

          <div className="prediction-footer">
            <span>Risk level</span>
            <b>Medium</b>
          </div>
        </div>

        <div className="signals-box">
          <span className="visual-label">RISK SIGNALS</span>

          <div>
            <span>Return frequency</span>
            <b>High</b>
          </div>

          <div>
            <span>Order value</span>
            <b>Elevated</b>
          </div>

          <div>
            <span>Delivery delay</span>
            <b>Normal</b>
          </div>
        </div>

        <div className="action-box">
          <div>
            <span className="visual-label">RECOMMENDED ACTION</span>
            <strong>Review before fulfilment</strong>
          </div>

          <span>→</span>
        </div>
      </div>
    </div>
  );
}

const steps = [
  {
    number: "01",
    title: "Order data comes in",
    text: "reTurnIQ receives order, product and customer signals such as order value, return history and delivery behaviour.",
  },
  {
    number: "02",
    title: "ML model evaluates risk",
    text: "The prediction engine combines these signals to estimate how likely an order is to result in a return.",
  },
  {
    number: "03",
    title: "Risk becomes explainable",
    text: "Instead of showing only a probability, reTurnIQ highlights the signals contributing to the predicted return risk.",
  },
  {
    number: "04",
    title: "Business takes action",
    text: "Teams can use the prediction, estimated cost and recommendations to make smarter return decisions.",
  },
];

function HowItWorks() {
  return (
    <section className="how-section" id="how-it-works">
      <div className="section-container">
        <div className="how-header">
          <span className="eyebrow">HOW IT WORKS</span>

          <h2>
        From raw signals
      <br />
       to <span>smarter decisions.</span>
       </h2>

          <p>
            reTurnIQ turns everyday order and customer data into an
            explainable return-risk decision.
          </p>
        </div>

        <div className="how-layout">
          <div className="steps">
            {steps.map((step) => (
              <div className="step" key={step.number}>
                <div className="step-number">{step.number}</div>

                <div className="step-content">
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </div>
            ))}
          </div>

          <PredictionDashboard />
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;