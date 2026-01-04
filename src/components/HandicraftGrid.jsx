import { Link } from "react-router-dom";
import { handicrafts } from "../config";
import { useWishlist } from "../context/WishlistContext";
import "../styles/ProductGrid.css";

export default function HandicraftGrid() {
  const { toggleWishlist, isWishlisted } = useWishlist();

  return (
    <div className="product-grid">
      {handicrafts.map((item) => (
        <Link
          to={`/product/${item.id}`}
          key={item.id}
          className="product-card"
        >
          <div className="image-wrapper">
            <img src={item.image} alt={item.name} />

            {/* ❤️ WISHLIST ICON */}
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

          <h4>{item.name}</h4>
          <p>₹{item.pricing.mrp}</p>
        </Link>
      ))}
    </div>
  );
}
