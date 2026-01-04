import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useEffect, useState } from "react";
import AccountMenu from "../pages/AccountMenu"; // import your AccountMenu
import "../styles/Header.css";

export default function Header() {
  const { cart } = useCart();
  const { wishlist } = useWishlist();

  const [hidden, setHidden] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false); // <-- menu state

  let lastScrollY = window.scrollY;
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Hide header on scroll
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > lastScrollY && window.scrollY > 120) {
        setHidden(true);
      } else {
        setHidden(false);
      }
      lastScrollY = window.scrollY;
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".profile-btn") && !e.target.closest(".account-menu")) {
        setAccountOpen(false);
      }
    };
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <header className={`header ${hidden ? "hide" : ""}`}>
      <div className="logo">
        <img src="/logos/Logo.png" alt="Aarohini" />
        <span>AAROHINI</span>
      </div>

      <nav>
        <Link to="/">Home</Link>
        <Link to="/?section=clothing">Clothing</Link>
        <Link to="/?section=handicraft">Handicraft</Link>

        <input className="search" placeholder="Search" />

        {/* ✅ PROFILE ICON */}
        <div
          className="profile-btn"
          onClick={() => setAccountOpen((prev) => !prev)}
        >
          👤
        </div>

        {/* Account Menu */}
        <AccountMenu open={accountOpen} setOpen={setAccountOpen} />

        {/* ❤️ WISHLIST */}
        <Link to="/wishlist" className="wishlist-link">
          ❤️
          {wishlist.length > 0 && (
            <span className="wishlist-count">{wishlist.length}</span>
          )}
        </Link>

        {/* 🛒 CART */}
        <Link to="/cart" className="cart-link">
          🛒
          {totalItems > 0 && (
            <span className="cart-count">{totalItems}</span>
          )}
        </Link>
      </nav>
    </header>
  );
}
