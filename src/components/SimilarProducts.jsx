import { products } from "../config";
import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import "../styles/NewArrivalsSection.css";

export default function SuggestedForYouSection() {
  const { toggleWishlist, isWishlisted } = useWishlist();

  // First 6 products for Suggested For You
  const suggestedItems = products.slice(0, 6);

  return (
    <section className="new-arrivals-section">
      <h2 className="section-title">Suggested For You</h2>

      <div className="new-arrivals-grid">
        {suggestedItems.map((item) => (
          <Link
            to={`/product/${item.id}`}
            key={item.id}
            className="arrival-card"
          >
            <div className="image-wrapper">
              <img src={item.image} alt={item.name} className="arrival-image" />
              <span
                className="wishlist-icon"
                onClick={(e) => {
                  e.preventDefault();
                  toggleWishlist(item);
                }}
              >
                {isWishlisted(item.id) ? "❤️" : "♡"}
              </span>
            </div>

            <h3>{item.name}</h3>
            <p className="price">
              ₹{Math.round(
                item.pricing.mrp - (item.pricing.mrp * item.pricing.discountPercent) / 100
              )}
            </p>

            <button className="view-btn" type="button">
              View Product
            </button>
          </Link>
        ))}
      </div>

      {/* ✅ View More button navigates to clothing page */}
     <div className="view-more-wrapper">
  <Link
    to="/?section=clothing"
    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
  >
    <button className="view-more-btn">View More</button>
  </Link>
</div>

    </section>
  );
}
