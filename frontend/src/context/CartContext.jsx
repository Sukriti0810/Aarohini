import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

// 🔐 Get user key
const getUserKey = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  return user?.email || "guest";
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  // ✅ FUNCTION TO LOAD CART
  const loadCart = () => {
    const key = `cart_${getUserKey()}`;
    const storedCart = localStorage.getItem(key);
    setCart(storedCart ? JSON.parse(storedCart) : []);
  };

  // ✅ LOAD ON FIRST RENDER
  useEffect(() => {
    loadCart();
  }, []);

  // 🔥 IMPORTANT FIX → RELOAD WHEN USER CHANGES
  useEffect(() => {
    const handleUserChange = () => {
      loadCart();
    };

    window.addEventListener("userChanged", handleUserChange);

    return () => window.removeEventListener("userChanged", handleUserChange);
  }, []);

  // 💾 SAVE CART
  useEffect(() => {
    const key = `cart_${getUserKey()}`;
    localStorage.setItem(key, JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    const exists = cart.find(
      (item) => item.id === product.id && item.size === product.size
    );

    if (exists) {
      setCart(
        cart.map((item) =>
          item.id === product.id && item.size === product.size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (id, size) => {
    setCart(cart.filter((item) => !(item.id === id && item.size === size)));
  };

  const increaseQty = (id, size) => {
    setCart(
      cart.map((item) =>
        item.id === id && item.size === size
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQty = (id, size) => {
    setCart(
      cart
        .map((item) =>
          item.id === id && item.size === size
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => {
    const key = `cart_${getUserKey()}`;
    setCart([]);
    localStorage.removeItem(key);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        increaseQty,
        decreaseQty,
        clearCart,
        loadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
};