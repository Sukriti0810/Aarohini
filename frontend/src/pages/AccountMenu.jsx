import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { getAuth, signOut, onAuthStateChanged } from "firebase/auth";
import "../styles/AccountMenu.css";

export default function AccountMenu({ open, setOpen }) {
  const navigate = useNavigate();
  const { cart, loadCart } = useCart(); // ✅ added loadCart
  const { wishlist, loadWishlist } = useWishlist(); // ✅ added loadWishlist
  const auth = getAuth();

  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, [auth]);

  if (!open) return null;

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = async () => {
    try {
      await signOut(auth);

      localStorage.removeItem("user");

      window.dispatchEvent(new Event("userChanged"));
      loadCart();
      loadWishlist();

      setUser(null);
      setOpen(false);

      navigate("/"); // no reload needed now
    } catch (error) {
      alert("Logout failed");
    }
  };

  return (
    <div className="account-menu-wrapper" onClick={() => setOpen(false)}>
      <div className="account-menu" onClick={(e) => e.stopPropagation()}>
        <h3>Welcome!</h3>
        <p>Access your account and manage items</p>

        {!user && (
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
        )}

        <div className="menu-section">
          <button
            className="pointer-btn"
            onClick={() => {
              setOpen(false);
              if (!user) navigate("/login");
              else navigate("/profile");
            }}
          >
            Profile
          </button>

          <button
            className="pointer-btn"
            onClick={() => {
              setOpen(false);
              navigate("/orders");
            }}
          >
            Orders
          </button>

          <button
            className="pointer-btn"
            onClick={() => {
              setOpen(false);
              navigate("/cart");
            }}
          >
            Cart {totalItems > 0 && `(${totalItems})`}
          </button>

          <button
            className="pointer-btn"
            onClick={() => {
              setOpen(false);
              navigate("/wishlist");
            }}
          >
            Wishlist {wishlist.length > 0 && `(${wishlist.length})`}
          </button>

          <button
            className="pointer-btn delivery-agent-btn"
            onClick={() => {
              setOpen(false);
              navigate("/become-delivery-agent");
            }}
          >
            Become Delivery Agent
          </button>

          <button
            className="pointer-btn"
            onClick={() => {
              setOpen(false);
              navigate("/start-selling");
            }}
          >
            Become a Seller
          </button>

          <button
            className="pointer-btn"
            onClick={() => {
              setOpen(false);
              navigate("/jobapply");
            }}
          >
            Job Apply
          </button>

          <button
            className="pointer-btn"
            onClick={() => {
              setOpen(false);
              navigate("/admin-auth");
            }}
          >
            Admin Dashboard
          </button>

          {user && (
            <button className="pointer-btn logout-btn" onClick={handleLogout}>
              Logout
            </button>
          )}
        </div>
      </div>
    </div>
  );
}