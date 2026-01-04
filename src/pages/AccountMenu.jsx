import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

import "../styles/AccountMenu.css";

export default function AccountMenu({ open, setOpen }) {
  const navigate = useNavigate();
  const { cart } = useCart();
  const { wishlist } = useWishlist();

  if (!open) return null;

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="account-menu-wrapper" onClick={() => setOpen(false)}>
      <div
        className="account-menu"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
      >
        <h3>Welcome!</h3>
        <p>Access your account and manage items</p>

        {/* ✅ LOGIN / SIGNUP */}
        <div className="login-buttons">
          <button
            className="login-btn"
            onClick={() => {
              setOpen(false);
              navigate("/login");
            }}
          >
            LOGIN
          </button>

          <button
            className="login-btn outline"
            onClick={() => {
              setOpen(false);
              navigate("/signup");
            }}
          >
            SIGN UP
          </button>
        </div>

        {/* MENU SECTIONS */}
        <div className="menu-section">
          {/* Display only */}
          <button className="pointer-btn">Orders</button>

          {/* Functional Cart */}
          <button
            className="pointer-btn"
            onClick={() => {
              setOpen(false);
              navigate("/cart");
            }}
          >
            Cart 🛒 {totalItems > 0 && `(${totalItems})`}
          </button>

          {/* Functional Wishlist */}
          <button
            className="pointer-btn"
            onClick={() => {
              setOpen(false);
              navigate("/wishlist");
            }}
          >
            Wishlist ❤️ {wishlist.length > 0 && `(${wishlist.length})`}
          </button>

          {/* Job Apply */}
<button
  className="pointer-btn"
  onClick={() => {
    setOpen(false);
    navigate("/jobapply");
  }}
>
  Job Apply 💼
</button>

    
       
        </div>
      </div>
    </div>
  );
}
