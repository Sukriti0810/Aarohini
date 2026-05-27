import { createContext, useContext, useEffect, useState } from "react";

const WishlistContext = createContext();

const getUserKey = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  return user?.email || "guest";
};

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);

  const loadWishlist = () => {
    const key = `wishlist_${getUserKey()}`;
    const stored = localStorage.getItem(key);
    setWishlist(stored ? JSON.parse(stored) : []);
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  useEffect(() => {
    const key = `wishlist_${getUserKey()}`;
    localStorage.setItem(key, JSON.stringify(wishlist));
  }, [wishlist]);

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      if (exists) {
        return prev.filter((item) => item.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const isWishlisted = (id) => {
    return wishlist.some((item) => item.id === id);
  };

  return (
    <WishlistContext.Provider
      value={{ wishlist, toggleWishlist, isWishlisted, loadWishlist }} // 👈 IMPORTANT
    >
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);