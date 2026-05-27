import { useEffect, useState, useRef } from "react";
import { auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import "../styles/Recommendation.css";

function Recommendation() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // ✅ prevent double API call (VERY IMPORTANT)
  const hasFetched = useRef(false);

  // 🔥 SCROLL LOGIC
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 5);
  };

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -300, behavior: "smooth" });
    setTimeout(checkScroll, 300);
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 300, behavior: "smooth" });
    setTimeout(checkScroll, 300);
  };

  // ✅ IMAGE HANDLER (WORKS FOR ALL TYPES)
  const getImage = (p) => {
    if (Array.isArray(p.images) && p.images.length > 0) {
      return p.images[0];
    }
    if (p.image) return p.image;
    if (p.imageUrl) return p.imageUrl;
    if (p.imageurl) return p.imageurl;

    return "https://via.placeholder.com/300";
  };

  // 🔥 FETCH AI DATA
  useEffect(() => {
    if (hasFetched.current) return; // 🚀 FIX duplicate call
    hasFetched.current = true;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user || !user.email) {
        setProducts([]);
        setLoading(false);
        return;
      }

      const fetchRecommendations = async () => {
        try {
          setLoading(true);

          const res = await fetch(
            `http://localhost:5002/api/ai/recommend/${user.email}`
          );

          const data = await res.json();

          console.log(" AI DATA:", data);

          setProducts(Array.isArray(data) ? data : []);
        } catch (err) {
          console.error("❌ AI FETCH ERROR:", err);
          setProducts([]);
        } finally {
          setLoading(false);
        }
      };

      fetchRecommendations();
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    checkScroll();
  }, [products]);

  // ✅ LOADING STATE
  if (loading) {
    return (
      <h3 style={{ textAlign: "center", marginTop: "30px" }}>
         Loading recommendations...
      </h3>
    );
  }

  // ✅ EMPTY STATE
  if (!products.length) {
    return (
      <h3 style={{ textAlign: "center", marginTop: "30px" }}>
        No recommendations yet
      </h3>
    );
  }

  return (
    <section className="ai-section">

      <div className="section-header">
        <h2> Recommended For You</h2>
      </div>

      <div className="scroll-wrapper">

        {/* LEFT BUTTON */}
        <button
          className={`scroll-btn left ${!canScrollLeft ? "disabled" : ""}`}
          onClick={scrollLeft}
          disabled={!canScrollLeft}
        >
          ◀
        </button>

        {/* PRODUCTS */}
        <div
          className="new-arrivals-grid"
          ref={scrollRef}
          onScroll={checkScroll}
        >
          {products.map((p, index) => {
            const productId = p.id || p._id || index;

            return (
              <div
                key={productId}
                className="arrival-card"
                onClick={() => {
                  if (p.type === "handicraft") {
                    navigate(`/handicraft-product/${productId}`);
                  } else {
                    navigate(`/product/${productId}`);
                  }
                }}
              >
                <img
                  src={getImage(p)}
                  alt={p.name || "product"}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://via.placeholder.com/300";
                  }}
                />

                <h3>{p.name || "No Name"}</h3>
                <p className="price">₹{p.price || "0"}</p>
              </div>
            );
          })}
        </div>

        {/* RIGHT BUTTON */}
        <button
          className={`scroll-btn right ${!canScrollRight ? "disabled" : ""}`}
          onClick={scrollRight}
          disabled={!canScrollRight}
        >
          ▶
        </button>
      </div>

      {/* SHOW MORE */}
      <div className="show-more-center">
        <button
          className="show-more-btn"
          onClick={() => {
            window.location.href = "/?section=clothing";
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          Show More
        </button>
      </div>

    </section>
  );
}

export default Recommendation;