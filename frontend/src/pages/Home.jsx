import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import { auth } from "../firebase";

import Filter from "../components/Filter";
import ProductGrid from "../components/ProductGrid";
import HandicraftGrid from "../components/HandicraftGrid";
import Handicraft from "../components/Handicraft";
import Testimonials from "../components/Testimonials";
import Homebanner from "../components/Homebanner";
//import SimilarProducts from "../components/SimilarProducts";
import NewArrivalsSection from "../components/NewArrivalsSection";
import Recommendation from "../components/Recommendation";
import ProductCard from "../components/ProductCard";


import "../App.css";

export default function Home() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);

  const section = params.get("section");
  const searchQuery = params.get("search")?.toLowerCase() || "";

  const [filters, setFilters] = useState({
    clothing: { color: null, price: null },
    handicraft: { color: null, price: null },
  });

  const [clothing, setClothing] = useState([]);
  const [handicraft, setHandicraft] = useState([]);
 // const [recommendations, setRecommendations] = useState([]);

  // 🔹 FETCH PRODUCTS
  useEffect(() => {

    fetch("http://localhost:5002/api/products")
      .then((res) => res.json())
      .then((data) =>
        setClothing(
          data
            .filter((p) => p.category === "clothing")
            .map((p) => ({
              ...p,
              type: "clothing",
              image:
                p.image ||
                p.imageurl ||
                p.imageUrl ||
                (Array.isArray(p.images) ? p.images[0] : null),
            }))
        )
      )
      .catch(console.error);

    fetch("http://localhost:5002/api/Handicraft")
      .then((res) => res.json())
      .then((data) =>
        setHandicraft(
          data.map((p) => ({
            ...p,
            type: "handicraft",
            image:
              p.image ||
              p.imageurl ||
              p.imageUrl ||
              (Array.isArray(p.images) ? p.images[0] : null),
          }))
        )
      )
      .catch(console.error);

  },  [auth.currentUser]);

  const applyFilters = (items, activeFilters) =>
    items.filter((item) => {
      const price = item.pricing?.mrp || item.price || 0;

      if (activeFilters.color && item.color !== activeFilters.color) {
        return false;
      }

      if (activeFilters.price) {
        const [min, max] = activeFilters.price;
        if (max && (price < min || price > max)) return false;
        if (!max && price < min) return false;
      }

      return true;
    });

  // 🔹 SEARCH FUNCTION
  const applySearch = (items) =>
    items.filter(
      (item) =>
        item.name?.toLowerCase().includes(searchQuery) ||
        item.category?.toLowerCase().includes(searchQuery) ||
        item.description?.toLowerCase().includes(searchQuery)
    );

  return (
    <div className="page fade-in">

  

      {/* CLOTHING SECTION */}
      {section === "clothing" && (
        <main className="layout">
          <Filter
            filters={filters.clothing}
            setFilters={(f) => setFilters((prev) => ({ ...prev, clothing: f }))}
          />
          <ProductGrid
            items={applySearch(applyFilters(clothing, filters.clothing))}
          />
        </main>
      )}

      {/* HANDICRAFT SECTION */}
      {section === "handicraft" && (
        <main className="layout">
          <Filter
            filters={filters.handicraft}
            setFilters={(f) =>
              setFilters((prev) => ({ ...prev, handicraft: f }))
            }
          />
          <HandicraftGrid
            items={applySearch(applyFilters(handicraft, filters.handicraft))}
          />
        </main>
      )}

      {/* HOME PAGE */}
      {!section && !searchQuery && (
        <>
          <Homebanner />
         <Recommendation />
          
          <NewArrivalsSection items={[...clothing, ...handicraft]} />
          <Handicraft />
          <Testimonials />
        </>
      )}

      {/* SEARCH RESULTS */}
      {!section && searchQuery && (
        <main className="layout">
          <ProductGrid items={applySearch([...clothing, ...handicraft])} />
        </main>
      )}

    </div>
  );
}