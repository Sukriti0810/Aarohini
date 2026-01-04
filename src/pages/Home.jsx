import Filter from "../components/Filter";
import ProductGrid from "../components/ProductGrid";
import HandicraftGrid from "../components/HandicraftGrid";
import { useLocation } from "react-router-dom";
import "../App.css";

// Sukriit's components
import Handicraft from "../components/Handicraft";
import Testimonials from "../components/Testimonials";
import Footer from "../components/Footer";
import Header from "../components/Header";
import Homebanner from "../components/Homebanner";
import SimilarProducts from "../components/SimilarProducts";
import NewArrivalsSection from "../components/NewArrivalsSection"; // ✅ import the new component

export default function Home() {
  const { search } = useLocation();
  const section = new URLSearchParams(search).get("section");

  const allItems = [
    { id: 1, name: "Macrame Bag", type: "handicraft", image: "/images/macrame.jpg", pricing: { mrp: 1500, discountPercent: 20 }, rating: { value: 4.5 } },
    { id: 2, name: "Handloom Saree", type: "handicraft", image: "/images/saree.jpg", pricing: { mrp: 3000, discountPercent: 15 }, rating: { value: 4.7 } },
    { id: 3, name: "Kurti Set", type: "clothing", image: "/images/kurti.jpg", pricing: { mrp: 2200, discountPercent: 18 }, rating: { value: 4.6 } },
    { id: 4, name: "Frock", type: "clothing", image: "/images/frock.jpg", pricing: { mrp: 1200, discountPercent: 10 }, rating: { value: 4.4 } },
    { id: 5, name: "Popsicle Weaving", type: "handicraft", image: "/images/weaving.jpg", pricing: { mrp: 800, discountPercent: 12 }, rating: { value: 4.3 } },
    { id: 6, name: "Khadi Fabric", type: "handicraft", image: "/images/khadi.jpg", pricing: { mrp: 1100, discountPercent: 14 }, rating: { value: 4.5 } },
  ];

  return (
    <div className="page fade-in">
      {/* 🔹 ONLY CLOTHING */}
      {section === "clothing" && (
        <main className="layout">
          <Filter />
          <ProductGrid />
        </main>
      )}

      {/* 🔹 ONLY HANDICRAFT */}
      {section === "handicraft" && <HandicraftGrid />}

      {/* 🔹 HOME (NO PRODUCTS) */}
      {!section && (
        <>
          <Header />
          <Homebanner />
          <SimilarProducts />

          {/* ✅ Use the new component */}
          <NewArrivalsSection items={allItems} />

          <Handicraft />
          <Testimonials />
          <Footer />
        </>
      )}
    </div>
  );
}
