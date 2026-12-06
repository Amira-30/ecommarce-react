import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { discountPercent, formatPrice, imageUrl, productPrice } from "../utils/format";
import { CartIcon, HeartIcon } from "./Icons";
import RatingStars from "./RatingStars";

export default function ProductCard({ product }) {
  const { addToCart, busyProductId } = useCart();
  const { isInWishlist, toggleWishlist, busyId } = useWishlist();
  const [adding, setAdding] = useState(false);

  if (!product) return null;

  const price = productPrice(product);
  const discount = discountPercent(product.price, product.priceAfterDiscount);
  const outOfStock = product.quantity !== undefined && product.quantity <= 0;
  const liked = isInWishlist(product._id);

  async function handleAdd(event) {
    event.preventDefault();
    event.stopPropagation();
    setAdding(true);
    await addToCart(product._id, 1);
    setAdding(false);
  }

  function handleWish(event) {
    event.preventDefault();
    event.stopPropagation();
    toggleWishlist(product._id);
  }

  return (
    <div className="product-card">
      <div className="product-media">
        <Link to={`/products/${product._id}`}>
          <img
            className="product-thumb"
            src={imageUrl(product.imageCover)}
            alt={product.title}
            loading="lazy"
          />
        </Link>
        {discount > 0 && <span className="badge-discount">-{discount}%</span>}
        {outOfStock && <span className="badge-out">Out of stock</span>}
        <button
          type="button"
          className={`wish-btn ${liked ? "active" : ""}`}
          onClick={handleWish}
          disabled={busyId === product._id}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
        >
          <HeartIcon size={17} filled={liked} />
        </button>
      </div>

      <div className="product-body">
        <span className="product-cat">
          {product.category?.name || product.brand?.name || "FreshCart"}
        </span>
        <Link to={`/products/${product._id}`} className="product-title">
          {product.title}
        </Link>

        <RatingStars value={product.ratingsAverage} count={product.ratingsQuantity} />

        <div className="d-flex align-items-center justify-content-between mt-auto pt-1">
          <div>
            <span className="price-current">{formatPrice(price)}</span>
            {discount > 0 && (
              <span className="price-old">{formatPrice(product.price)}</span>
            )}
          </div>
          <button
            type="button"
            className="btn btn-fc btn-sm rounded-circle d-grid"
            style={{ width: 38, height: 38 }}
            onClick={handleAdd}
            disabled={adding || outOfStock || busyProductId === product._id}
            aria-label="Add to cart"
          >
            {adding ? (
              <span className="spinner-border spinner-border-sm" aria-hidden="true" />
            ) : (
              <CartIcon size={17} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
