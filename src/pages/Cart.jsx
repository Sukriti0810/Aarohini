import "../styles/Cart.css";
import { useCart } from "../context/CartContext";
import { useState } from "react";

const Cart = () => {
  const { cart, removeFromCart, increaseQty, decreaseQty } = useCart();
  const [showSummary, setShowSummary] = useState(false);
  const [toast, setToast] = useState("");

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="cart-container">
      {toast && <div className="toast">{toast}</div>}

      <div className="cart-left">
        {cart.length === 0 ? (
          <h2 style={{ padding: "40px" }}>Your cart is empty 🛒</h2>
        ) : (
          cart.map((item) => (
            <div className="cart-item" key={`${item.id}-${item.size}`}>
              <img src={item.image} alt={item.title} />

              <div className="cart-details">
                <h3>{item.title}</h3>

                {item.size && (
                  <p className="cart-size">
                    Size: <strong>{item.size}</strong>
                  </p>
                )}

                <p className="cart-price">₹{item.price}</p>

                <div className="qty-controls">
                  <button onClick={() => decreaseQty(item.id, item.size)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => increaseQty(item.id, item.size)}>+</button>
                </div>

                {/* Only Remove button remains */}
                <div className="cart-actions">
                  <button
                    className="remove-btn"
                    onClick={() => removeFromCart(item.id, item.size)}
                  >
                    REMOVE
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
          onClick={() => setShowSummary(true)}
          disabled={cart.length === 0}
        >
          PLACE ORDER
        </button>
      </div>

      {showSummary && (
        <div className="summary-overlay">
          <div className="summary-modal">
            <h2>Order Summary</h2>

            {cart.map((item) => (
              <p key={`${item.id}-${item.size}`}>
                {item.title} ({item.size}) × {item.quantity}
              </p>
            ))}

            <h3>Total: ₹{totalPrice}</h3>

            <button onClick={() => setShowSummary(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
