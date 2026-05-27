import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import "../styles/ProductDetailHandicraft.css";
import SimilarProductsSection from "../components/SimilarProductsSection";
import RecentlyViewedSection from "../components/RecentlyViewedSection";
import { useNavigate } from "react-router-dom";
import ProductReviews from "../components/ProductReviews";

// 🔥 FIREBASE IMPORT
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function ProductDetailHandicraft() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  // ✅ FETCH FROM FIRESTORE (FIXED)
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const ref = doc(db, "Handicraft", id);
        const snap = await getDoc(ref);

        if (!snap.exists()) {
          console.log("No such product");
          return;
        }

        const found = snap.data();

        const images = found.images?.length
          ? found.images
          : [found.imageurl || found.imageUrl || "/placeholder.png"];

        const mrp = found.mrp || found.price || 0;
        const discount = found.discount || 0;
        const finalPrice = Math.round(mrp - (mrp * discount) / 100);

        const formattedProduct = {
          ...found,
          images,
          description:
            found.description ||
            found.desc ||
            found.details ||
            "No description available.",
        };

        setProduct(formattedProduct);
        setActiveImage(images[0]);

        // ✅ Recently viewed
        const recent = JSON.parse(localStorage.getItem("recentlyViewed")) || [];

        const filtered = recent.filter((p) => String(p.id) !== String(id));

        const newItem = {
          id,
          name: found.name,
          image: images[0],
          price: finalPrice,
          category: "handicraft",
        };

        localStorage.setItem(
          "recentlyViewed",
          JSON.stringify([newItem, ...filtered].slice(0, 10)),
        );
      } catch (err) {
        console.error("Error fetching product:", err);
      }
    };

    fetchProduct();
  }, [id]);

  if (!product) return <p style={{ padding: 40 }}>Loading...</p>;

  const mrp = product.mrp || product.price;
  const discount = product.discount || 0;
  const price = Math.round(mrp - (mrp * discount) / 100);

  const productIdForReview = String(id);

  const handleBuyNow = () => {
    addToCart({
      id: productIdForReview,
      title: product.name,
      price,
      image: activeImage,
      category: "handicraft",
      quantity: 1,

      // 🔥 CRITICAL FIX
      sellerEmail: product.sellerEmail,
      sellerId: product.sellerId,
    });
    navigate("/checkout");
  };

  return (
    <div className="hd-container">
      <div className="hd-grid">
        {/* LEFT IMAGES */}
        <div className="hd-images">
          <div className="hd-thumbs">
            {product.images.map((img, i) => (
              <img
                key={i}
                src={img}
                alt="thumb"
                onClick={() => setActiveImage(img)}
                className={activeImage === img ? "active" : ""}
              />
            ))}
          </div>

          <div className="hd-main-img">
            <img src={activeImage} alt={product.name} />
          </div>
        </div>

        {/* RIGHT INFO */}
        <div className="hd-info">
          <h1>{product.name}</h1>

          <div className="hd-price-row">
            <span className="hd-mrp">₹{mrp}</span>
            <span className="hd-price">₹{price}</span>
            {discount > 0 && <span className="hd-off">{discount}% OFF</span>}
          </div>

          {/* ACTION BUTTONS */}
          <div className="hd-actions">
            {/* ADD TO CART */}
            <button
              className="hd-cart-btn"
              onClick={() => {
                const existingCart =
                  JSON.parse(localStorage.getItem("cart")) || [];

                const exists = existingCart.find(
                  (item) => String(item.id) === String(productIdForReview),
                );

                if (exists) {
                  showToast("Already in cart", "error");
                  return;
                }

                addToCart({
                  id: productIdForReview,
                  title: product.name,
                  price,
                  image: activeImage,
                  category: "handicraft",
                  quantity: 1,

                  // 🔥 CRITICAL FIX
                  sellerEmail: product.sellerEmail,
                  sellerId: product.sellerId,
                });

                showToast("Added to cart", "success");
              }}
            >
              🛒 Add to Cart
            </button>

            {/* WISHLIST */}
            <button
              className={`hd-wish-btn ${
                isWishlisted(productIdForReview) ? "active" : ""
              }`}
              onClick={() =>
                toggleWishlist({
                  id: productIdForReview,
                  title: product.name,
                  price,
                  image: activeImage,
                  category: "handicraft",
                })
              }
            >
              {isWishlisted(productIdForReview)
                ? "Wishlisted"
                : "Add to Wishlist"}
            </button>
          </div>

          {/* BUY NOW */}
          <div className="hd-buy-wrapper">
            <button className="hd-buy-btn" onClick={handleBuyNow}>
              ⚡ Buy Now
            </button>
          </div>

          {/* 🔥 MYNTRA STYLE SECTION */}
          <div className="hd-extra">
            <hr className="section-divider" />

            {/* PRODUCT DETAILS */}
            <div className="product-details-section">
              <h3>PRODUCT DETAILS</h3>
              <p>{product.description}</p>
            </div>

            <hr className="section-divider" />

            {/* CUSTOMER REVIEWS */}
            <ProductReviews productId={productIdForReview} />
          </div>
        </div>
      </div>

      {/* RELATED */}
      <SimilarProductsSection
        productId={id}
        type="handicraft"
        productName={product.name}
      />

      <RecentlyViewedSection
        userId={localStorage.getItem("uid")}
        currentId={id}
      />
    </div>
  );
}
