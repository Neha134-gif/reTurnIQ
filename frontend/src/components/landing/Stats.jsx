const stats = [
  {
    number: "200K+",
    label: "Orders analyzed",
  },
  {
    number: "6+",
    label: "Risk signals",
  },
  {
    number: "3",
    label: "Risk levels",
  },
  {
    number: "ML",
    label: "Powered predictions",
  },
];

function Stats() {
  return (
    <section className="stats-section">
      <div className="stats-container">
        {stats.map((stat, index) => (
          <div className="stat-item" key={stat.label}>
            <div className="stat-top">
              <span className="stat-number-index">
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className="stat-arrow">↗</span>
            </div>

            <div className="stat-main">
              <h3>{stat.number}</h3>
              <p>{stat.label}</p>
            </div>

            <div className="stat-line" />
          </div>
        ))}
      </div>
    </section>
  );
}

export default Stats;