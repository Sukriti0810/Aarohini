import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db, auth } from "../firebase";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import "../styles/ProductDetail.css";

import SimilarProductsSection from "../components/SimilarProductsSection";
import RecentlyViewedSection from "../components/RecentlyViewedSection";
import ProductReviews from "../components/ProductReviews";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { addToCart, cartItems } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [popupMessage, setPopupMessage] = useState("");
  const [showSizePopup, setShowSizePopup] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      const ref = doc(db, "products", id);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const data = snap.data();

        const images = data.images?.length
          ? data.images
          : [data.image || data.imageUrl];

        setProduct({ id: snap.id, ...data, images });
        setActiveImage(images[0]);

        const recent = JSON.parse(localStorage.getItem("recentlyViewed")) || [];
        const filtered = recent.filter((p) => p.id !== id);

        const newItem = {
          id,
          name: data.name,
          image: images[0],
          price: Math.round(data.mrp - (data.mrp * data.discount) / 100),
          category: "clothing",
        };

        localStorage.setItem(
          "recentlyViewed",
          JSON.stringify([newItem, ...filtered].slice(0, 10)),
        );
      }
    };

    fetchProduct();
  }, [id]);

  if (!product) return null;

  const sellingPrice = Math.round(
    product.mrp - (product.mrp * product.discount) / 100,
  );

  const showPopup = (msg) => {
    setPopupMessage(msg);
    setTimeout(() => setPopupMessage(""), 2500);
  };

  const handleAddToCart = async () => {
    if (!selectedSize) return showPopup("Select size");

    const stock = product.sizes?.[selectedSize] ?? 0;
    if (stock <= 0) return showPopup("Out of stock");

    const exists = cartItems?.some(
      (item) => item.id === id && item.size === selectedSize,
    );

    if (exists) return showPopup("Already in cart");

    addToCart({
      id,
      title: product.name,
      price: sellingPrice,
      image: activeImage,
      size: selectedSize,
    });

    await updateDoc(doc(db, "products", id), {
      sizes: {
        ...product.sizes,
        [selectedSize]: stock - 1,
      },
    });

    showPopup("Added to cart");
  };

  const handleBuyNow = () => {
    if (!selectedSize) return showPopup("Select size");

    navigate("/checkout", {
      state: {
        buyNowItem: {
          id,
          title: product.name,
          price: sellingPrice,
          image: activeImage,
          size: selectedSize,
          quantity: 1,
        },
      },
    });
  };

  return (
    <>
      <div className="hd-container">
        {popupMessage && <div className="custom-popup">{popupMessage}</div>}

        <div className="hd-grid">
          {/* LEFT IMAGES */}
          <div className="hd-images">
            <div className="hd-thumbs">
              {product.images.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  onClick={() => setActiveImage(img)}
                  className={activeImage === img ? "active" : ""}
                />
              ))}
            </div>

            <div className="hd-main-img">
              <img src={activeImage} alt={product.name} />
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="hd-info">
            <h1>{product.name}</h1>

            <div className="hd-price-row">
              <span className="hd-mrp">₹{product.mrp}</span>
              <span className="hd-price">₹{sellingPrice}</span>
              <span className="hd-off">{product.discount}% OFF</span>
            </div>

            {/* SIZE */}
            <div className="size-header-row">
              <span>Select Size</span>

              <button
                className="size-chart-btn"
                onClick={() => setShowSizePopup(true)}
              >
                Size Chart
              </button>
            </div>

            <div className="size-row">
              {Object.entries(product.sizes || {})
                .sort(([a], [b]) => {
                  const order = ["XS", "S", "M", "L", "XL", "XXL"];
                  return order.indexOf(a) - order.indexOf(b);
                })
                .map(([size, stock]) => (
                  <button
                    key={size}
                    disabled={stock === 0}
                    className={`size-btn ${
                      selectedSize === size ? "active-size" : ""
                    } ${stock === 0 ? "out-of-stock" : ""}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
            </div>

            {/* BUTTONS */}
            <div className="hd-actions">
              <button className="hd-cart-btn" onClick={handleAddToCart}>
                Add to Cart
              </button>

              <button
                className={`hd-wish-btn ${isWishlisted(id) ? "active" : ""}`}
                onClick={() =>
                  toggleWishlist({
                    id,
                    title: product.name,
                    price: sellingPrice,
                    image: activeImage,
                    category: "clothing",
                  })
                }
              >
                {isWishlisted(id) ? "Wishlisted" : "Add to Wishlist"}
              </button>
            </div>

            <div className="hd-buy-wrapper">
              <button className="hd-buy-btn" onClick={handleBuyNow}>
                Buy Now
              </button>
            </div>

            {/* EXTRA */}
            <div className="hd-extra">
              <hr className="section-divider" />

              <div className="product-details-section">
                <h3>PRODUCT DETAILS</h3>
                <p>{product.description}</p>
              </div>

              <hr className="section-divider" />

              <ProductReviews productId={id} />
            </div>
          </div>
        </div>

        {/* SIZE POPUP */}
        {showSizePopup && (
          <div className="popup-overlay">
            <div className="popup-box">
              <h3>Size Chart</h3>

              <table>
                <thead>
                  <tr>
                    <th>Size</th>
                    <th>Bust (in)</th>
                    <th>Waist (in)</th>
                    <th>Hip (in)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>XS</td><td>32-34</td><td>26-28</td><td>34-36</td></tr>
                  <tr><td>S</td><td>34-36</td><td>28-30</td><td>36-38</td></tr>
                  <tr><td>M</td><td>36-38</td><td>30-32</td><td>38-40</td></tr>
                  <tr><td>L</td><td>38-40</td><td>32-34</td><td>40-42</td></tr>
                  <tr><td>XL</td><td>40-42</td><td>34-36</td><td>42-44</td></tr>
                </tbody>
              </table>

              <button
                className="popup-close-btn"
                onClick={() => setShowSizePopup(false)}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>

      <SimilarProductsSection
        productId={id}
        type="clothing"
        productName={product.name}
      />

      <RecentlyViewedSection userId={auth.currentUser?.email} currentId={id} />
    </>
  );
}