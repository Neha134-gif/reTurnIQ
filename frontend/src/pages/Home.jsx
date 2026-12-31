import Navbar from "../components/landing/Navbar";
import Hero from "../components/landing/Hero";
import DemoPreview from "../components/landing/DemoPreview";
import Stats from "../components/landing/Stats";
import Features from "../components/landing/Features";
import HowItWorks from "../components/landing/HowItWorks";
import UseCases from "../components/landing/UseCases";
import Pricing from "../components/landing/Pricing";
import CTA from "../components/landing/CTA";
import Footer from "../components/landing/Footer";

function Home() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <DemoPreview />
        <Stats />
        <Features />
        <HowItWorks />
        <UseCases />
        <Pricing />
        <CTA />
        <Footer />
      </main>
    </>
  );
}

export default Home;