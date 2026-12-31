function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        {/* ---------- TOP ---------- */}

        <div className="footer-top">

          {/* Brand */}
          <div className="footer-brand">
            <a href="#home" className="footer-logo">
              <img
                src="/logo/returniq-icon.svg"
                alt="reTurnIQ"
                className="footer-logo-icon"
              />

              <span>
                reTurn<span>IQ</span>
              </span>
            </a>

            <p>
              Predict returns. Understand risk.
              <br />
              Protect revenue.
            </p>
          </div>


          {/* Product */}
          <div className="footer-column">
            <span className="footer-heading">
              Product
            </span>

            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#use-cases">Use cases</a>
            <a href="#pricing">Pricing</a>
          </div>


          {/* Platform */}
          <div className="footer-column">
            <span className="footer-heading">
              Platform
            </span>

            <a href="/login">Log in</a>
            <a href="/signup">Get started</a>
          </div>

        </div>


        {/* ---------- BOTTOM ---------- */}

        <div className="footer-bottom">

          <span>
            © 2026 reTurnIQ. All rights reserved.
          </span>

          <span className="footer-tagline">
            Return intelligence for smarter decisions.
          </span>

        </div>

      </div>
    </footer>
  );
}

export default Footer;