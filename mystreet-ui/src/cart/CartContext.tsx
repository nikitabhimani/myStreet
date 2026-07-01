import { createContext, useContext, useEffect, useState, useRef } from "react";
import API from "../api/api";
import { useAuth } from "../auth/AuthContext";

const CartContext = createContext<any>(null);

export const CartProvider = ({ children }: any) => {

  const { isAuthenticated, isAdmin } = useAuth();

  const [cart, setCart] = useState<any[]>(() => {
    const cached = localStorage.getItem("cart");
    return cached ? JSON.parse(cached) : [];
  });

  const [loading, setLoading] = useState(false);

  const fetching = useRef(false);

  const fetchCart = async () => {

    if (!isAuthenticated || fetching.current) return;

    try {
      fetching.current = true;
      setLoading(true);

      const res = await API.get("/api/cart");

      console.log("Cart fetched", res.data);

      const items = res?.data?.items || [];

      setCart(items);

      localStorage.setItem("cart", JSON.stringify(items));

    } catch (err: any) {

      console.error("Cart fetch failed", err);

      // IMPORTANT: reset to empty array on failure
      setCart([]);

    } finally {
      setLoading(false);
      fetching.current = false;
    }
  };

  const addToCart = async (productId: number) => {

    const newItem = { productId, quantity: 1 };

    // optimistic update
    setCart((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      return [...safePrev, newItem];
    });

    try {

      await API.post("/api/cart/add", {
        productId,
        quantity: 1
      });

      // background sync
      fetchCart();

    } catch {

      // rollback
      setCart((prev) =>
        prev.filter((item) => item.productId !== productId)
      );
    }
  };

  const removeFromCart = async (productId: number) => {

    const prev = cart;

    setCart((items) => {
      const safeItems = Array.isArray(items) ? items : [];
      return safeItems.filter((i) => i.productId !== productId);
    });

    try {

      await API.delete(`/api/cart/remove/${productId}`);

    } catch {

      setCart(prev);

    }
  };

  const clearCart = async () => {

    const prev = cart;

    setCart([]);

    try {

      await API.delete("/api/cart/clear");

    } catch {

      setCart(prev);

    }
  };

  /* ---------------- LOAD CART ---------------- */

  useEffect(() => {

    if (isAuthenticated && !isAdmin) {
      fetchCart();
    }

  }, [isAuthenticated, isAdmin]);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        fetchCart,
        addToCart,
        removeFromCart,
        clearCart,
        cartCount: cart.length
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);