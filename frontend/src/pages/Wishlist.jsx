import { useNavigate } from "react-router-dom";
import "../styles/Wishlist.css";
import { useWishlist } from "../context/WishlistContext";

export default function Wishlist() {
  const navigate = useNavigate();
  const { wishlist, toggleWishlist } = useWishlist();

  if (!wishlist || wishlist.length === 0) {
    return (
      <div style={{ padding: "60px", textAlign: "center" }}>
        <h2>Your wishlist is empty ❤️</h2>
      </div>
    );
  }

  return (
    <div className="wishlist-page">
      <h1 className="wishlist-title">My Wishlist</h1>

      <div className="wishlist-grid">
        {wishlist.map((item) => (
          <div key={item.id} className="wishlist-card">
            {/* HEART */}
            <span
              className="wishlist-heart"
              onClick={() => toggleWishlist(item)}
            >
              ❤️
            </span>

            {/* IMAGE */}
            <img
              src={item.image}
              alt={item.title}
              className="wishlist-image"
              onError={(e) => (e.target.src = "/placeholder.png")}
              onClick={() => {
                if (item.category === "handicraft") {
                  navigate(`/handicraft-product/${item.id}`, {
                    state: { from: "wishlist" },
                  });
                } else {
                  navigate(`/product/${item.id}`, {
                    state: { from: "wishlist" },
                  });
                }
              }}
            />

            {/* INFO */}
            <div className="wishlist-info">
              <h3>{item.title}</h3>
              <p className="wishlist-price">₹{item.price}</p>

              <button
                className="wishlist-btn remove-btn"
                onClick={() => toggleWishlist(item)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}