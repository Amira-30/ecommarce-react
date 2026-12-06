import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import client from "../api/client";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isLoggedIn, token } = useAuth();
  const toast = useToast();

  const [cart, setCart] = useState(null);
  const [numOfCartItems, setNumOfCartItems] = useState(0);
  const [loading, setLoading] = useState(false);
  const [busyProductId, setBusyProductId] = useState(null);

  const applyResponse = useCallback((data) => {
    setCart(data?.data || null);
    setNumOfCartItems(data?.numOfCartItems ?? data?.data?.products?.length ?? 0);
  }, []);

  const refreshCart = useCallback(async () => {
    if (!isLoggedIn) {
      setCart(null);
      setNumOfCartItems(0);
      return null;
    }
    setLoading(true);
    try {
      const { data } = await client.get("/cart");
      applyResponse(data);
      return data;
    } catch (error) {
      return null;
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn, applyResponse]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart, token]);

  const addToCart = useCallback(
    async (productId, count = 1) => {
      if (!isLoggedIn) {
        toast.show("Please login first to add products to your cart", "warning");
        return null;
      }
      setBusyProductId(productId);
      try {
        const { data } = await client.post("/cart", { productId });
        if (count > 1) {
          await client.put(`/cart/${productId}`, { count });
        }
        // Re-read the cart so every item carries the full product object.
        await refreshCart();
        toast.show("Product added to your cart", "success");
        return data;
      } catch (error) {
        toast.show(error.friendlyMessage || "Could not add the product", "danger");
        return null;
      } finally {
        setBusyProductId(null);
      }
    },
    [isLoggedIn, toast, refreshCart]
  );

  const updateCount = useCallback(
    async (productId, count) => {
      if (count < 1) return null;
      setBusyProductId(productId);
      try {
        const { data } = await client.put(`/cart/${productId}`, { count });
        await refreshCart();
        return data;
      } catch (error) {
        toast.show(error.friendlyMessage || "Could not update the quantity", "danger");
        return null;
      } finally {
        setBusyProductId(null);
      }
    },
    [toast, refreshCart]
  );

  const removeFromCart = useCallback(
    async (productId) => {
      setBusyProductId(productId);
      try {
        const { data } = await client.delete(`/cart/${productId}`);
        await refreshCart();
        toast.show("Product removed from your cart", "info");
        return data;
      } catch (error) {
        toast.show(error.friendlyMessage || "Could not remove the product", "danger");
        return null;
      } finally {
        setBusyProductId(null);
      }
    },
    [toast, refreshCart]
  );

  const clearCart = useCallback(async () => {
    try {
      await client.delete("/cart");
      setCart(null);
      setNumOfCartItems(0);
      toast.show("Cart cleared", "info");
      return true;
    } catch (error) {
      toast.show(error.friendlyMessage || "Could not clear the cart", "danger");
      return false;
    }
  }, [toast]);

  const value = useMemo(
    () => ({
      cart,
      items: cart?.products || [],
      totalPrice: cart?.totalCartPrice || 0,
      numOfCartItems,
      loading,
      busyProductId,
      refreshCart,
      addToCart,
      updateCount,
      removeFromCart,
      clearCart,
    }),
    [
      cart,
      numOfCartItems,
      loading,
      busyProductId,
      refreshCart,
      addToCart,
      updateCount,
      removeFromCart,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside a CartProvider");
  return context;
}
