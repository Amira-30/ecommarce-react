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

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isLoggedIn, token } = useAuth();
  const toast = useToast();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const ids = useMemo(() => products.map((product) => product._id), [products]);

  const refreshWishlist = useCallback(async () => {
    if (!isLoggedIn) {
      setProducts([]);
      return;
    }
    setLoading(true);
    try {
      const { data } = await client.get("/wishlist");
      setProducts(Array.isArray(data?.data) ? data.data : []);
    } catch (error) {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist, token]);

  const addToWishlist = useCallback(
    async (productId) => {
      if (!isLoggedIn) {
        toast.show("Please login first to save products", "warning");
        return false;
      }
      setBusyId(productId);
      try {
        await client.post("/wishlist", { productId });
        await refreshWishlist();
        toast.show("Product added to your wishlist", "success");
        return true;
      } catch (error) {
        toast.show(error.friendlyMessage || "Could not update the wishlist", "danger");
        return false;
      } finally {
        setBusyId(null);
      }
    },
    [isLoggedIn, toast, refreshWishlist]
  );

  const removeFromWishlist = useCallback(
    async (productId) => {
      setBusyId(productId);
      try {
        await client.delete(`/wishlist/${productId}`);
        await refreshWishlist();
        toast.show("Product removed from your wishlist", "info");
        return true;
      } catch (error) {
        toast.show(error.friendlyMessage || "Could not update the wishlist", "danger");
        return false;
      } finally {
        setBusyId(null);
      }
    },
    [toast, refreshWishlist]
  );

  const toggleWishlist = useCallback(
    (productId) => {
      if (ids.includes(productId)) return removeFromWishlist(productId);
      return addToWishlist(productId);
    },
    [ids, addToWishlist, removeFromWishlist]
  );

  const value = useMemo(
    () => ({
      products,
      ids,
      count: products.length,
      loading,
      busyId,
      refreshWishlist,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      isInWishlist: (id) => ids.includes(id),
    }),
    [
      products,
      ids,
      loading,
      busyId,
      refreshWishlist,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
    ]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used inside a WishlistProvider");
  return context;
}
