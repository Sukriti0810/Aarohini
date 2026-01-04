import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../styles/Wishlist.css";

export default function Wishlist() {
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState([]);
  const [toast, setToast] = useState("");

  // Load wishlist from localStorage
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("wishlist")) || [];
    setWishlist(stored);
  }, []);

  // Remove item from wishlist
  const removeFromWishlist = (id) => {
    const updated = wishlist.filter((item) => item.id !== id);
    setWishlist(updated);
    localStorage.setItem("wishlist", JSON.stringify(updated));
    setToast("Removed from Wishlist ❤️");
    setTimeout(() => setToast(""), 2000);
  };

  if (wishlist.length === 0) {
    return <h2 style={{ padding: "40px" }}>Your Wishlist is empty ❤️</h2>;
  }

  return (
    <div className="wishlist-page">
      {toast && <div className="toast">{toast}</div>}

      <h1 className="wishlist-title">My Wishlist</h1>

      <div className="wishlist-grid">
        {wishlist.map((item) => (
          <div key={item.id} className="wishlist-card">
            {/* Heart icon to remove */}
            <span
              className="wishlist-heart"
              onClick={() => removeFromWishlist(item.id)}
            >
              ❤️
            </span>

            {/* Product image → click navigates to product detail */}
            <img
              src={item.image}
              alt={item.name}
              className="wishlist-image"
              onClick={() => navigate(`/product/${item.id}`)}
            />

            <div className="wishlist-info">
              <h3 className="wishlist-name">{item.name}</h3>

              {/* Price */}
              <p className="wishlist-price">₹{item.pricing.mrp}</p>

              {/* Rating */}
              <p className="wishlist-rating">
                ⭐ {item.rating?.value || 4.1} | {item.rating?.count || 120} ratings
              </p>

              {/* Only Remove button, centered */}
              <div className="wishlist-actions">
                <button
                  className="wishlist-btn remove-btn"
                  onClick={() => removeFromWishlist(item.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
