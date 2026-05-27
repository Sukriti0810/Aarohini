import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useEffect, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { FiUser, FiHeart, FiShoppingCart } from "react-icons/fi";
import AccountMenu from "../pages/AccountMenu";
import "../styles/Header.css";

export default function Header() {
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();

  const [hidden, setHidden] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [search, setSearch] = useState("");

  let lastScrollY = window.scrollY;
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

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

  const handleSearch = (e) => {
    if (e.key === "Enter" && search.trim()) {
      navigate(`/?search=${encodeURIComponent(search.trim())}`);
      setSearch("");
    }
  };

  return (
    <header className={`header ${hidden ? "hide" : ""}`}>
      <Link to="/" className="logo">
  <img src="/logos/Logo.png" alt="Aarohini" />
  <span>AAROHINI</span>
</Link>

      <nav>
        <Link to="/">Home</Link>
        <Link to="/?section=clothing">Clothing</Link>
        <Link to="/?section=handicraft">Handicraft</Link>

        {/* ✅ SEARCH BAR */}
        <div className="search-wrapper">
  <FiSearch className="search-icon" />
  <input
    className="search"
    placeholder="Search products..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    onKeyDown={handleSearch}
  />
</div>


        <div
          className="icon-wrapper profile-wrapper"
          onClick={() => setAccountOpen((prev) => !prev)}
        >
          <FiUser size={22} />
          <span>Profile</span>
        </div>

        <AccountMenu open={accountOpen} setOpen={setAccountOpen} />

        <Link to="/wishlist" className="icon-wrapper">
          <FiHeart size={22} />
          <span>Wishlist</span>
        </Link>

        <Link to="/cart" className="icon-wrapper cart-wrapper">
          <FiShoppingCart size={22} />
          <span>Cart</span>
          {totalItems > 0 && <span className="cart-count">{totalItems}</span>}
        </Link>
      </nav>
    </header>
  );
}