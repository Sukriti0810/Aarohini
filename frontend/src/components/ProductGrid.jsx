import { Link } from "react-router-dom";
import "../styles/ProductGrid.css";
import { useWishlist } from "../context/WishlistContext";
import { useState } from "react";

export default function ProductGrid({ items = [] }) {
  const { toggleWishlist, isWishlisted } = useWishlist();
  const [sortBy, setSortBy] = useState("recommended");

  if (items.length === 0) {
    return (
      <p style={{ textAlign: "center", margin: "2rem 0" }}>
        No Clothing available.
      </p>
    );
  }

  /* ===== SORT LOGIC (FINAL & WORKING) ===== */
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
      {/* ===== SORT BAR ===== */}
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

      {/* ===== PRODUCT GRID ===== */}
      <div className="product-grid">
        {sortedItems.map((item) => {
          const mrp = item.pricing?.mrp || item.price || 0;
          const discount = item.pricing?.discountPercent || 0;
          const finalPrice = Math.round(mrp - (mrp * discount) / 100);

          // ✅ ONLY FIX (ROUTE DECISION)
          const productLink =
            item.type === "handicraft"
              ? `/handicraft-product/${item.id}`
              : `/product/${item.id}`;

          return (
            <Link to={productLink} key={item.id} className="product-card">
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
                <img src={item.images?.[0] || item.image} alt={item.name} />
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