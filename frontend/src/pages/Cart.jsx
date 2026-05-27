import "../styles/Cart.css";

import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
const Cart = () => {
  const { cart, removeFromCart, increaseQty, decreaseQty } = useCart();
  const { wishlist, toggleWishlist } = useWishlist(); // ✅ inside component
  const navigate = useNavigate();

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const moveToWishlist = (item) => {
    // check if already in wishlist
    const exists = wishlist.some((wItem) => wItem.id === item.id);

    if (!exists) {
      toggleWishlist(item); // add to wishlist
    }

    removeFromCart(item.id, item.size); // always remove from cart
  };

  return (
    <div className="cart-container">
      <div className="cart-left">
        {cart.length === 0 ? (
          <h2>Your cart is empty</h2>
        ) : (
          cart.map((item) => (
            <div className="cart-item" key={`${item.id}-${item.size}`}>
              <img
                src={item.image}
                alt={item.title}
                className="wishlist-image"
                onError={(e) => (e.target.src = "/placeholder.png")}
                onClick={() => {
                  if (item.category === "handicraft") {
                    navigate(`/handicraft-product/${item.id}`, {
                      state: { from: "wishlist" },
                    });
                  } else {
                    navigate(`/product/${item.id}`, {
                      state: { from: "wishlist" },
                    });
                  }
                }}
              />

              <div className="cart-details">
                <h3>{item.title}</h3>
                <p>Size: {item.size}</p>
                <p>₹{item.price}</p>

                <div className="qty-controls">
                  <button onClick={() => decreaseQty(item.id, item.size)}>
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button onClick={() => increaseQty(item.id, item.size)}>
                    +
                  </button>
                </div>

                <div className="cart-actions">
                  <button
                    className="remove-btn"
                    onClick={() => removeFromCart(item.id, item.size)}
                  >
                    REMOVE
                  </button>

                  <button
                    className="wishlist-move-btn"
                    onClick={() => moveToWishlist(item)}
                  >
                    MOVE TO WISHLIST
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="cart-right">
        <h3>PRICE DETAILS</h3>
        <p>Total Items: {cart.length}</p>
        <p>Total Price: ₹{totalPrice}</p>

        <button
          className="place-order"
          onClick={() => navigate("/checkout")}
          disabled={cart.length === 0}
        >
          PLACE ORDER
        </button>
      </div>
    </div>
  );
};

export default Cart;