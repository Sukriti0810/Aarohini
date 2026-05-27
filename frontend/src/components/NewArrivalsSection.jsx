import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import "../styles/home.css";

export default function NewArrivalsSection() {
  const { toggleWishlist, isWishlisted } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    fetch("http://localhost:5002/api/products")
      .then(res => res.json())
      .then(data => {
        const clothing = data.filter(p => p.category === "clothing");
        setProducts(clothing);
        setLoading(false);
      })
      .catch(err => {
        console.error("Fetch error:", err);
        setLoading(false);
      });
  }, []);

  const items = products.slice(0, 16);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 5);
  };

  const scrollLeft = () => {
    scrollRef.current.scrollBy({ left: -300, behavior: "smooth" });
    setTimeout(checkScroll, 300);
  };

  const scrollRight = () => {
    scrollRef.current.scrollBy({ left: 300, behavior: "smooth" });
    setTimeout(checkScroll, 300);
  };

  useEffect(() => {
    checkScroll();
  }, [items]);

  if (loading) return <p>Loading new arrivals...</p>;

  return (
   <section className="new-arrivals-section">
  <div className="section-header">
    <h2>New Arrivals</h2>
  </div>

  <div className="scroll-wrapper">
    <button
      className={`scroll-btn left ${!canScrollLeft ? "disabled" : ""}`}
      onClick={scrollLeft}
      disabled={!canScrollLeft}
    >
      ◀
    </button>

    <div
      className="new-arrivals-grid horizontal"
      ref={scrollRef}
      onScroll={checkScroll}
    >
      {items.map(item => {
        const mrp = item.pricing?.mrp || item.mrp || item.price || 0;
        const discount = item.pricing?.discountPercent || item.discount || 0;
        const finalPrice = Math.round(mrp - (mrp * discount) / 100);

        return (
          <Link
            to={`/product/${item.id}`}
            key={item.id}
            className="arrival-card"
          >
            <div className="image-wrapper">
              <img src={item.images?.[0] || item.image} alt={item.name} />
            </div>

            <h3>{item.name}</h3>
            <p className="price">₹{finalPrice}</p>
          </Link>
        );
      })}
    </div>

    <button
      className={`scroll-btn right ${!canScrollRight ? "disabled" : ""}`}
      onClick={scrollRight}
      disabled={!canScrollRight}
    >
      ▶
    </button>
  </div>

  {/* ✅ SHOW MORE BUTTON BELOW GRID */}
  <div className="show-more-wrapper">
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