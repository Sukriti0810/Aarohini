import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/home.css";

export default function Handicraft() {
  const [items, setItems] = useState([]);
  const scrollRef = useRef(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    fetch("http://localhost:5002/api/Handicraft")
      .then(res => res.json())
      .then(data => {
        const latest8 = data.slice(-8).reverse();
        setItems(latest8);
      })
      .catch(err => console.error("Handicraft home fetch error:", err));
  }, []);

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

  if (items.length === 0) return null;

  return (
    <section className="new-arrivals-section">
      <div className="section-header">
        <h2>Handicrafts</h2>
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
          {items.map(item => (
            <Link
              to={`/handicraft-product/${item.id}`}
              key={item.id}
              className="arrival-card"
            >
              <img
                src={
                  Array.isArray(item.images) && item.images.length > 0
                    ? item.images[0]
                    : item.image || item.imageUrl || item.imageurl || "/placeholder.png"
                }
                alt={item.name}
                onError={(e) => (e.target.src = "/placeholder.png")}
              />
              <h3>{item.name}</h3>
              <p className="price">₹{item.price}</p>
            </Link>
          ))}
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
            window.location.href = "/?section=handicraft";
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          Show More
        </button>
      </div>
    </section>
  );
}
