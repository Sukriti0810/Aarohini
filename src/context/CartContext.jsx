import { createContext, useContext, useEffect, useState } from "react";

/* ==============================
   CREATE CONTEXT
================================ */
const CartContext = createContext();

/* ==============================
   PROVIDER
================================ */
export const CartProvider = ({ children }) => {
  // 🔐 Cart stored in localStorage
  const [cart, setCart] = useState(() => {
    const storedCart = localStorage.getItem("cart");
    return storedCart ? JSON.parse(storedCart) : [];
  });

  // 💾 Save cart whenever it changes
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  /* ==============================
     ADD TO CART
  ================================ */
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

  /* ==============================
     REMOVE ITEM
  ================================ */
  const removeFromCart = (id, size) => {
    setCart(cart.filter(item => !(item.id === id && item.size === size)));
  };

  /* ==============================
     INCREASE QUANTITY
  ================================ */
  const increaseQty = (id, size) => {
    setCart(
      cart.map(item =>
        item.id === id && item.size === size
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  /* ==============================
     DECREASE QUANTITY
  ================================ */
  const decreaseQty = (id, size) => {
    setCart(
      cart
        .map(item =>
          item.id === id && item.size === size
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  /* ==============================
     CLEAR CART (FOR ORDER)
  ================================ */
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
  };

  /* ==============================
     CONTEXT VALUE
  ================================ */
  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        increaseQty,
        decreaseQty,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

/* ==============================
   CUSTOM HOOK
================================ */
export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
};
