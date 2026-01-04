import "./../styles/Handicraft.css";
import { Link } from "react-router-dom";
import { handicrafts } from "../config";

export default function HandicraftSection() {
  return (
    <section className="new-arrivals-section">
      <h2 className="section-title">Handicrafts</h2>

      <div className="new-arrivals-grid">
        {handicrafts.slice(0, 4).map((item) => (
          <Link
            to={`/product/${item.id}`}   // ✅ FIXED
            key={item.id}
            className="arrival-card"
          >
            <img src={item.image} alt={item.name} />

            <h3>{item.name}</h3>

            <p className="price">
              ₹{Math.round(
                item.pricing.mrp -
                  (item.pricing.mrp * item.pricing.discountPercent) / 100
              )}
            </p>

            <button className="view-btn" type="button">
              View Product
            </button>
          </Link>
        ))}
      </div>

      {/* View More */}
      <div className="view-more-wrapper">
        <Link
          to="/?section=handicraft"
          onClick={() => window.scrollTo(0, 0)}
        >
          <button className="view-more-btn">View More</button>
        </Link>
      </div>
    </section>
  );
}
