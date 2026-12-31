import Logo from "../common/Logo";
import Button from "../common/Button";

function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo />

        <nav className="navbar-links" aria-label="Main navigation">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#use-cases">Use cases</a>
          <a href="#pricing">Pricing</a>
        </nav>

        <div className="navbar-action">
          <Button href="/signup">Get Started →</Button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;