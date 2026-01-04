import { products, handicrafts } from "../config";
import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import "../styles/NewArrivalsSection.css";

export default function NewArrivalsSection() {
  const { toggleWishlist, isWishlisted } = useWishlist();

  // Last 6 products in reverse order for New Arrivals
  const newArrivalItems = [...products]
    .slice(-6) // take last 6 products
    .reverse(); // reverse to show newest first

  return (
    <section className="new-arrivals-section">
      <h2 className="section-title">New Arrivals</h2>

      <div className="new-arrivals-grid">
        {newArrivalItems.map((item) => (
          <Link
            to={`/product/${item.id}`}
            key={item.id}
            className="arrival-card"
          >
            <div className="image-wrapper">
              <img
                src={item.image}
                alt={item.name}
                className="arrival-image"
              />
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
    </section>
  );
}
