import { Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import Terms from "./pages/Terms";
import Wishlist from "./pages/Wishlist";
import JobApply from "./pages/JobApply"; 
import "./App.css";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

import About from "./pages/About";

export default function App() {
  const location = useLocation();
  const hideHeaderFooter = location.pathname === "/terms";

  return (
    <>
      {!hideHeaderFooter && <Header />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/about" element={<About />} />
        <Route path="/jobapply" element={<JobApply />} />
      </Routes>

      {!hideHeaderFooter && <Footer />}
    </>
  );
}
