import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { products, handicrafts } from "../config";
import "../styles/ProductDetail.css";
import { useCart } from "../context/CartContext";

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [showSizeChart, setShowSizeChart] = useState(false);
  const [showSizeError, setShowSizeError] = useState(false);
  const [showCartToast, setShowCartToast] = useState(false);
  const [showWishlistToast, setShowWishlistToast] = useState(false);
  const [selectedSize, setSelectedSize] = useState(null);
  const [inWishlist, setInWishlist] = useState(false);

  const allItems = [...products, ...handicrafts];
  const product = allItems.find((item) => item.id === Number(id));

  if (!product) {
    return <h2 style={{ padding: "40px" }}>Product not found</h2>;
  }

  const finalPrice = Math.round(
    product.pricing.mrp -
      (product.pricing.mrp * product.pricing.discountPercent) / 100
  );

  // ---------- Add to Cart ----------
  const handleAddToCart = () => {
    if (product.type === "clothing" && !selectedSize) {
      setShowSizeError(true);
      return;
    }

    addToCart({
      id: product.id,
      title: product.name,
      image: product.image,
      price: finalPrice,
      size: selectedSize,
      type: product.type,
    });

    setShowSizeError(false);
    setShowCartToast(true);
    setTimeout(() => setShowCartToast(false), 3000);
  };

  // ---------- Wishlist Toggle ----------
  const handleWishlistToggle = () => {
    const stored = JSON.parse(localStorage.getItem("wishlist")) || [];
    const exists = stored.find((p) => p.id === product.id);

    if (exists) {
      // Remove from wishlist
      const updated = stored.filter((p) => p.id !== product.id);
      localStorage.setItem("wishlist", JSON.stringify(updated));
      setInWishlist(false);
    } else {
      // Add to wishlist
      localStorage.setItem("wishlist", JSON.stringify([product, ...stored]));
      setInWishlist(true);
    }

    setShowWishlistToast(true);
    setTimeout(() => setShowWishlistToast(false), 2000);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setSelectedSize(null);

    // Check if product is in wishlist
    const stored = JSON.parse(localStorage.getItem("wishlist")) || [];
    const exists = stored.find((p) => p.id === product.id);
    setInWishlist(!!exists);
  }, [id, product.id]);

  // ---------- Recently Viewed ----------
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("recent")) || [];
    const updated = [product, ...stored.filter((p) => p.id !== product.id)];
    localStorage.setItem("recent", JSON.stringify(updated.slice(0, 8)));
  }, [product]);

  const recent = JSON.parse(localStorage.getItem("recent")) || [];

  return (
    <div className="product-detail-page">
      {/* Toasts */}
      {showCartToast && <div className="toast">Item added to cart 🛒</div>}
      {showWishlistToast && (
        <div className="toast">
          {inWishlist ? "Added to Wishlist ❤️" : "Removed from Wishlist ♡"}
        </div>
      )}

      <Link to="/" className="back-btn">
        ← Back
      </Link>

      <div className="product-top">
        {/* IMAGE */}
        <div className="image-section" style={{ position: "relative" }}>
          <img src={product.image} alt={product.name} />

          {/* Wishlist Heart */}
          <span
            className="wishlist-icon-detail"
            onClick={handleWishlistToggle}
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              fontSize: "26px",
              cursor: "pointer",
              color: inWishlist ? "red" : "#555",
            }}
          >
            {inWishlist ? "❤️" : "♡"}
          </span>
        </div>

        {/* INFO */}
        <div className="info-section">
          <h1 className="product-name">{product.name}</h1>

          {/* ⭐ RATING */}
          <div className="rating">
            ⭐ {product.rating?.value || 4.2} | {product.rating?.count || 120}{" "}
            ratings
          </div>

          {/* 💰 PRICE SECTION */}
          <div className="price-box">
            <span className="special-label" style={{ display: "block", textAlign: "center" }}>
              Special Price
            </span>
            <div className="price-row">
              <span className="final-price">₹{finalPrice}</span>
              <span className="mrp">₹{product.pricing.mrp}</span>
              <span className="discount">{product.pricing.discountPercent}% off</span>
            </div>
          </div>

          {/* 👗 SIZE SELECTION */}
          {product.type === "clothing" && (
            <div className="sizes">
              <div className="size-header">
                <span>Select Size</span>
                <button
                  className="size-chart-btn"
                  onClick={() => setShowSizeChart(true)}
                >
                  Size Chart
                </button>
              </div>

              <div className="size-options">
                {["S", "M", "L", "XL", "XXL", "3XL"].map((size) => (
                  <button
                    key={size}
                    className={`size-btn ${selectedSize === size ? "active" : ""}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>

              {showSizeError && (
                <p className="size-error">
                  Please select a size before adding to cart
                </p>
              )}
            </div>
          )}

          {/* 🛒 ADD TO CART */}
          <div className="add-cart-center">
            <button className="add-cart-btn" onClick={handleAddToCart}>
              Add to Cart
            </button>
          </div>

          {/* 📄 DESCRIPTION */}
          <div className="description">
            <h2>Product Description</h2>
            <p>{product.description}</p>
          </div>
        </div>
      </div>

      {/* SIMILAR PRODUCTS */}
      <div className="similar-section">
        <h2>Similar Products</h2>
        <div className="similar-grid">
          {allItems
            .filter((item) => item.type === product.type && item.id !== product.id)
            .slice(0, 4)
            .map((item) => (
              <Link key={item.id} to={`/product/${item.id}`} className="product-card">
                <img src={item.image} alt={item.name} />
                <div className="card-info">
                  <span className="card-price">
                    ₹{Math.round(
                      item.pricing.mrp -
                        (item.pricing.mrp * item.pricing.discountPercent) / 100
                    )}
                  </span>
                  <span className="card-rating">⭐ {item.rating?.value || 4.1}</span>
                </div>
              </Link>
            ))}
        </div>
      </div>

      {/* RECENTLY VIEWED */}
      {recent.length > 1 && (
        <div className="recent-section">
          <h2>Recently Viewed</h2>
          <div className="similar-grid">
            {recent
              .filter((item) => item.id !== product.id)
              .slice(0, 4)
              .map((item) => (
                <Link key={item.id} to={`/product/${item.id}`} className="product-card">
                  <img src={item.image} alt={item.name} />
                  <div className="card-meta">
                    <span className="card-price">
                      ₹{Math.round(
                        item.pricing.mrp -
                          (item.pricing.mrp * item.pricing.discountPercent) / 100
                      )}
                    </span>
                    <span className="card-rating">⭐ {item.rating?.value || 4.1}</span>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      )}

      {/* SIZE CHART */}
      {showSizeChart && (
        <div className="size-chart-overlay">
          <div className="size-chart-modal">
            <h3>Size Chart</h3>
            <table>
              <thead>
                <tr>
                  <th>Size</th>
                  <th>Bust</th>
                  <th>Waist</th>
                  <th>Length</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>S</td>
                  <td>34</td>
                  <td>28</td>
                  <td>44</td>
                </tr>
                <tr>
                  <td>M</td>
                  <td>36</td>
                  <td>30</td>
                  <td>45</td>
                </tr>
                <tr>
                  <td>L</td>
                  <td>38</td>
                  <td>32</td>
                  <td>46</td>
                </tr>
                <tr>
                  <td>XL</td>
                  <td>40</td>
                  <td>34</td>
                  <td>47</td>
                </tr>
              </tbody>
            </table>

            <button className="close-chart" onClick={() => setShowSizeChart(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
