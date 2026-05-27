import { Link } from "react-router-dom";
import "../styles/ProductGrid.css";
import { useWishlist } from "../context/WishlistContext";
import { useState } from "react";

export default function HandicraftGrid({ items = [] }) {
  const { toggleWishlist, isWishlisted } = useWishlist();
  const [sortBy, setSortBy] = useState("recommended");

  if (items.length === 0) {
    return (
      <p style={{ textAlign: "center", margin: "2rem 0" }}>
        No Handicrafts available.
      </p>
    );
  }

  /* ===== SORT LOGIC ===== */
  const sortedItems = [...items].sort((a, b) => {
    const priceA = a.pricing?.mrp || a.price || 0;
    const priceB = b.pricing?.mrp || b.price || 0;

    const timeA = a.createdAt?.seconds || 0;
    const timeB = b.createdAt?.seconds || 0;

    switch (sortBy) {
      case "new":
        return timeB - timeA;
      case "priceLowHigh":
        return priceA - priceB;
      case "priceHighLow":
        return priceB - priceA;
      default:
        return 0;
    }
  });

  return (
    <div className="product-area">
      {/* SORT */}
      <div className="myntra-sort-wrapper">
        <div className="myntra-sort">
          <span className="sort-label">Sort by :</span>

          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="recommended">Recommended</option>
            <option value="new">New Arrivals</option>
            <option value="priceLowHigh">Price: Low to High</option>
            <option value="priceHighLow">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* GRID */}
      <div className="product-grid">
        {sortedItems.map((item) => {
          const mrp = item.pricing?.mrp || item.price || 0;
          const discount = item.pricing?.discountPercent || 0;
          const finalPrice = Math.round(mrp - (mrp * discount) / 100);

          // ✅ FIXED IMAGE LOGIC (MAIN FIX)
          const imageSrc =
            (item.images && item.images[0]) ||
            item.image ||
            item.imageurl ||
            "/placeholder.png";

          return (
            <Link
              to={`/handicraft-product/${item.id}`}
              key={item.id}
              className="product-card"
            >
              <span
                className={`wishlist-heart ${
                  isWishlisted(item.id) ? "active" : ""
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  toggleWishlist(item);
                }}
              />

              <div className="image-wrapper">
                <img
                  src={imageSrc}
                  alt={item.name}
                  onError={(e) => {
                    e.target.src = "/placeholder.png";
                  }}
                />
              </div>

              <h4>{item.name}</h4>
              <p>₹{finalPrice}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
