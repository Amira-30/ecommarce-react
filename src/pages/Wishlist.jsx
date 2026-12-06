import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import ProductCard from "../components/ProductCard";
import { useWishlist } from "../context/WishlistContext";

export default function Wishlist() {
  const { products, loading } = useWishlist();

  if (loading) return <Loader label="Loading your wishlist..." />;

  return (
    <div className="page-wrap">
      <div className="container pt-4">
        <div className="breadcrumb-fc">
          <Link to="/">Home</Link> / <span>Wishlist</span>
        </div>

        <h1 className="section-title mb-1">My wishlist</h1>
        <p className="section-sub mb-4">
          {products.length} saved product{products.length === 1 ? "" : "s"}
        </p>

        {products.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            message="Tap the heart on any product to save it here."
            actionLabel="Browse products"
            actionTo="/products"
          />
        ) : (
          <div className="row g-3">
            {products.map((product) => (
              <div className="col-6 col-md-4 col-lg-3" key={product._id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
