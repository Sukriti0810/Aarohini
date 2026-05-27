import { useState, useEffect } from "react";
import "./../styles/home.css";


import img5 from "../components/images/home-banner1.webp";
import img2 from "../components/images/home-banner2.png";
import img3 from "../components/images/home-banner3.jpg";
import img4 from "../components/images/home-banner4.webp";
import img1 from "../components/images/home-banner.png";

const images = [img1, img2, img3, img4, img5];


export default function HomeBanner() {
  const [current, setCurrent] = useState(0);
  const [sellerCount, setSellerCount] = useState(0);
  const [jobCount, setJobCount] = useState(0);

  // 🔁 AUTO SLIDE
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);



  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % images.length);
  };

  const prevSlide = () => {
    setCurrent((prev) =>
      prev === 0 ? images.length - 1 : prev - 1
    );
  };

  return (
    <section className="home-banner">
      {/* SLIDER */}
      <div className="banner-slider">
        <img
          src={images[current]}
          alt="Women artisans working"
          className="banner-image"
        />

        {/* ARROWS */}
        <button className="arrow left" onClick={prevSlide}>
          ❮
        </button>
        <button className="arrow right" onClick={nextSlide}>
          ❯
        </button>

        {/* DOTS */}
        <div className="dots">
          {images.map((_, index) => (
            <span
              key={index}
              className={`dot ${index === current ? "active" : ""}`}
              onClick={() => setCurrent(index)}
            />
          ))}
        </div>
      </div>

      {/* CONTENT */}
      <div className="banner-content">
       <h1 className="home-tagline">
  Threads of Culture and Waves of Change
</h1>

      </div>
    </section>
  );
}