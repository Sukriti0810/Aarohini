import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/RecentlyViewed.css";

export default function RecentlyViewedSection({ currentId }) {
  const [items, setItems] = useState([]);
  const sliderRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    let recent = JSON.parse(localStorage.getItem("recentlyViewed")) || [];

    // remove current product from recently viewed
    if (currentId) {
      recent = recent.filter(item => item.id !== currentId);
    }

    setItems(recent);
  }, [currentId]);

  const scrollLeft = () =>
    sliderRef.current.scrollBy({ left: -300, behavior: "smooth" });
  const scrollRight = () =>
    sliderRef.current.scrollBy({ left: 300, behavior: "smooth" });

  const handleClick = (item) => {
    const link =
      item.category === "handicraft"
        ? `/handicraft-product/${item.id}`
        : `/product/${item.id}`;

    navigate(link);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);
  };

  if (!items.length) return null;

  return (
    <div className="recent-section">
      <h2>Recently Viewed</h2>

      <div className="recent-wrapper">
        <button className="recent-nav-btn left" onClick={scrollLeft}>
          ‹
        </button>

        <div className="recent-slider" ref={sliderRef}>
          {items.map((item, i) => (
            <div
              key={i}
              className="recent-card"
              onClick={() => handleClick(item)}
            >
              <img
                src={item.image || "/placeholder.png"}
                alt={item.name}
                onError={(e) => (e.target.src = "/placeholder.png")}
              />
              <p className="title">{item.name}</p>
              <p className="price">₹{item.price}</p>
            </div>
          ))}
        </div>

        <button className="recent-nav-btn right" onClick={scrollRight}>
          ›
        </button>
      </div>
    </div>
  );
}