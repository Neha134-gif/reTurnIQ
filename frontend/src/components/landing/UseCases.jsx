function OrderQueueVisual() {
  return (
    <div className="use-visual">
      <span className="visual-label">ORDER QUEUE</span>

      <div className="order-row">
        <span>#RT-1024</span>
        <b className="high">HIGH</b>
      </div>

      <div className="order-row">
        <span>#RT-1021</span>
        <b className="medium">MEDIUM</b>
      </div>

      <div className="order-row">
        <span>#RT-1018</span>
        <b className="low">LOW</b>
      </div>

      <div className="order-row">
        <span>#RT-1015</span>
        <b className="high">HIGH</b>
      </div>
    </div>
  );
}

function WhyVisual() {
  return (
    <div className="use-visual">
      <span className="visual-label">WHY THIS ORDER IS RISKY</span>

      <div className="why-row">
        <span>Return frequency</span>
        <b>HIGH</b>
      </div>

      <div className="why-row">
        <span>Order value</span>
        <b>ELEVATED</b>
      </div>

      <div className="why-row">
        <span>Delivery delay</span>
        <b>NORMAL</b>
      </div>

      <div className="confidence">
        <span>Signals contributing to risk</span>
        <strong>2 / 3</strong>
      </div>
    </div>
  );
}

function ImpactVisual() {
  return (
    <div className="use-visual impact-visual">
      <span className="visual-label">RETURN IMPACT</span>

      <div className="impact-number">37.53%</div>

      <span>Return probability</span>

      <div className="impact-divider"></div>

      <div className="impact-cost">
        <span>Estimated return cost</span>
        <strong>₹75.06</strong>
      </div>

      <div className="impact-footer">
        <span>Potential order impact</span>
        <strong>₹2,499</strong>
      </div>
    </div>
  );
}

function ActionVisual() {
  return (
    <div className="use-visual action-visual">
      <div className="action-title">
        <span className="visual-label">AI RECOMMENDATION</span>
        <b>READY</b>
      </div>

      <h4>Review this order</h4>

      <p>
        High return risk detected from multiple behavioural signals.
      </p>

      <div className="action-button">
        Take action →
      </div>
    </div>
  );
}

const useCases = [
  {
    number: "01",
    label: "PREDICT",
    title: "Prioritize high-risk orders",
    description:
      "Identify orders with a higher likelihood of return before they become costly reverse-logistics events.",
    visual: <OrderQueueVisual />,
  },
  {
    number: "02",
    label: "EXPLAIN",
    title: "Understand why returns happen",
    description:
      "See the behavioural and order signals contributing to return risk instead of relying on a probability score alone.",
    visual: <WhyVisual />,
  },
  {
    number: "03",
    label: "QUANTIFY",
    title: "Estimate return impact",
    description:
      "Translate predicted return risk into an estimated financial impact for better business decisions.",
    visual: <ImpactVisual />,
  },
  {
    number: "04",
    label: "ACT",
    title: "Take smarter action",
    description:
      "Use AI-assisted recommendations to decide which orders deserve attention and what action to take.",
    visual: <ActionVisual />,
  },
];

function UseCases() {
  return (
    <section className="use-cases-section" id="use-cases">
      <div className="section-container">
        <div className="use-cases-heading">
          <div>
            <span className="eyebrow">BUSINESS INTELLIGENCE</span>

            <h2>
              From return risk
              <br />
              to <span>smarter decisions.</span>
            </h2>
          </div>

          <p>
            reTurnIQ helps teams understand which returns are likely, why they
            may happen, and what the potential impact could be.
          </p>
        </div>

        <div className="use-cases-grid">
          {useCases.map((item) => (
            <article className="use-card" key={item.number}>
              <div className="use-card-top">
                <span>{item.number}</span>
                <span>↗</span>
              </div>

              {item.visual}

              <div className="use-card-content">
                <span className="use-label">{item.label}</span>

                <h3>{item.title}</h3>

                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default UseCases;