import { Link } from "react-router-dom";
import "../styles/Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-links">
        <Link to="/about">About Us</Link>
        <Link to="/contact">Contact Us</Link>
        <Link to="/terms">Terms & Conditions</Link>
        <Link to="/customer-feedback">Customer Feedback</Link>
      </div>

      <p className="footer-text">
        © {new Date().getFullYear()} Aarohini. All rights reserved.
      </p>
    </footer>
  );
}