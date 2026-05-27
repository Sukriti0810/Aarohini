import { useNavigate } from "react-router-dom";
import "../styles/StartSelling.css";

export default function StartSelling() {
  const navigate = useNavigate();

  return (
    <div className="sell-page">
      {/* HEADER */}
      <header className="sell-header">
        <div className="sell-logo">AAROHINI</div>

        <div className="sell-buttons">
          <button
            className="btn-outline"
            onClick={() => navigate("/seller-login")}
          >
            Existing Seller
          </button>

          <button
            className="btn-primary"
            onClick={() => navigate("/seller-profile")}
          >
            Start Selling
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="hero-section">
        <div className="hero-image">
          <img src="/assets/women-artisan.png" alt="Women Artisans" />
        </div>

        <div className="hero-content">
          <h1>Turn Your Creativity into Earnings ✨</h1>
          <p>
            Join Aarohini and showcase your handmade crafts, crochet items,
            gifts, and creative work. Empower yourself and grow your identity
            within Banasthali Vidyapith.
          </p>

          <button
            className="btn-primary hero-btn"
            onClick={() => navigate("/seller-profile")}
          >
            Start Your Journey
          </button>
        </div>
      </section>

      {/* STEPS */}
      <section className="steps-section">
        <h2>Start selling in 3 simple steps</h2>
        <p className="subtitle">
          Create your shop and start earning in minutes
        </p>

        <div className="steps">
          <div className="step-card">
            <div className="icon-circle">1</div>
            <h3>Create Account</h3>
            <ul>
              <li>Register with your Banasthali email</li>
              <li>Set up your seller profile</li>
            </ul>
          </div>

          <div className="step-card">
            <div className="icon-circle">2</div>
            <h3>Add Details</h3>
            <ul>
              <li>Enter your brand & product type</li>
              <li>Complete verification details</li>
            </ul>
          </div>

          <div className="step-card">
            <div className="icon-circle">3</div>
            <h3>Start Selling</h3>
            <ul>
              <li>Upload your handmade products</li>
              <li>Receive and manage orders</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}