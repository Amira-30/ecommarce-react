import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import client from "../api/client";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import ProductCard from "../components/ProductCard";
import RatingStars from "../components/RatingStars";
import { CartIcon, CheckIcon, HeartIcon, MinusIcon, PlusIcon } from "../components/Icons";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { useWishlist } from "../context/WishlistContext";
import { discountPercent, formatDate, formatPrice, imageUrl, productPrice } from "../utils/format";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn, user } = useAuth();
  const { addToCart, busyProductId } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { show: showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [reviewsMeta, setReviewsMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [reviewForm, setReviewForm] = useState({ review: "", rating: 5 });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      try {
        const { data } = await client.get(`/products/${id}`);
        if (!active) return;
        const item = data?.data || null;
        setProduct(item);
        setActiveImage(item?.images?.[0] || item?.imageCover || "");
        setQuantity(1);

        if (item?.category?._id) {
          const relatedRes = await client.get("/products", {
            params: { category: item.category._id, limit: 4 },
          });
          if (!active) return;
          setRelated((relatedRes.data?.data || []).filter((entry) => entry._id !== item._id).slice(0, 4));
        }
      } catch (error) {
        if (active) {
          setProduct(null);
          showToast(error.friendlyMessage || "Could not load this product", "danger");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProduct();
    return () => {
      active = false;
    };
  }, [id, showToast]);

  useEffect(() => {
    let active = true;

    async function loadReviews(page = 1) {
      try {
        const { data } = await client.get(`/products/${id}/reviews`, {
          params: { limit: 5, page },
        });
        if (!active) return;
        setReviews(data?.data || []);
        setReviewsMeta({
          total: data?.results || 0,
          page: data?.metadata?.currentPage || 1,
          pages: data?.metadata?.numberOfPages || 1,
        });
      } catch (error) {
        if (active) setReviews([]);
      }
    }

    loadReviews();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleAddToCart() {
    setAdding(true);
    await addToCart(id, quantity);
    setAdding(false);
  }

  async function submitReview(event) {
    event.preventDefault();
    if (!isLoggedIn) {
      showToast("Please login to write a review", "warning");
      navigate("/login", { state: { from: { pathname: `/products/${id}` } } });
      return;
    }
    if (reviewForm.review.trim().length < 3) {
      showToast("Please write a short review first", "warning");
      return;
    }

    setSubmittingReview(true);
    try {
      await client.post(`/products/${id}/reviews`, {
        review: reviewForm.review.trim(),
        rating: Number(reviewForm.rating),
      });
      showToast("Thanks! Your review was added", "success");
      setReviewForm({ review: "", rating: 5 });
      const { data } = await client.get(`/products/${id}/reviews`, {
        params: { limit: 5, page: 1 },
      });
      setReviews(data?.data || []);
      setReviewsMeta({
        total: data?.results || 0,
        page: data?.metadata?.currentPage || 1,
        pages: data?.metadata?.numberOfPages || 1,
      });
    } catch (error) {
      showToast(error.friendlyMessage || "Could not add your review", "danger");
    } finally {
      setSubmittingReview(false);
    }
  }

  if (loading) return <Loader label="Loading product..." />;

  if (!product) {
    return (
      <div className="container py-5">
        <EmptyState
          title="Product not found"
          message="This product may have been removed."
          actionLabel="Back to products"
          actionTo="/products"
        />
      </div>
    );
  }

  const price = productPrice(product);
  const discount = discountPercent(product.price, product.priceAfterDiscount);
  const liked = isInWishlist(product._id);
  const images = product.images?.length ? product.images : [product.imageCover];
  const inStock = product.quantity === undefined || product.quantity > 0;

  return (
    <div className="page-wrap">
      <div className="container pt-4">
        <div className="breadcrumb-fc">
          <Link to="/">Home</Link> / <Link to="/products">Products</Link> /{" "}
          <span>{product.title}</span>
        </div>

        <div className="row g-4">
          <div className="col-lg-5">
            <img
              src={imageUrl(activeImage)}
              alt={product.title}
              className="detail-img-main mb-2"
            />
            <div className="d-flex gap-2 flex-wrap">
              {images.map((image) => (
                <img
                  key={image}
                  src={imageUrl(image)}
                  alt={product.title}
                  className={`detail-thumb ${activeImage === image ? "active" : ""}`}
                  onClick={() => setActiveImage(image)}
                />
              ))}
            </div>
          </div>

          <div className="col-lg-7">
            <span className="badge bg-fc-light text-fc mb-2">
              {product.category?.name}
            </span>
            <h1 className="h3 fw-semibold mb-2">{product.title}</h1>

            <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
              <RatingStars value={product.ratingsAverage} count={product.ratingsQuantity} />
              <span className="text-muted small">
                {product.sold || 0} sold
              </span>
              {product.brand?.name && (
                <Link
                  to={`/brands/${product.brand._id}`}
                  className="badge bg-light text-dark text-decoration-none"
                >
                  {product.brand.name}
                </Link>
              )}
            </div>

            <div className="d-flex align-items-baseline gap-2 mb-3">
              <span className="h4 fw-bold mb-0">{formatPrice(price)}</span>
              {discount > 0 && (
                <>
                  <span className="price-old">{formatPrice(product.price)}</span>
                  <span className="badge bg-danger">-{discount}%</span>
                </>
              )}
            </div>

            <p className="text-muted" style={{ whiteSpace: "pre-line" }}>
              {product.description}
            </p>

            <div className="d-flex align-items-center gap-3 mb-4">
              <div className="qty-box">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  aria-label="Decrease quantity"
                >
                  <MinusIcon />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((value) =>
                      Math.min(product.quantity || 10, value + 1)
                    )
                  }
                  aria-label="Increase quantity"
                >
                  <PlusIcon />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-fc d-flex align-items-center gap-2 px-4"
                onClick={handleAddToCart}
                disabled={!inStock || adding || busyProductId === product._id}
              >
                {adding ? (
                  <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                ) : (
                  <CartIcon size={18} />
                )}
                Add to cart
              </button>

              <button
                type="button"
                className={`btn ${liked ? "btn-danger" : "btn-outline-fc"} d-flex align-items-center gap-2`}
                onClick={() => toggleWishlist(product._id)}
              >
                <HeartIcon size={18} filled={liked} />
                {liked ? "In wishlist" : "Wishlist"}
              </button>
            </div>

            <div className="row g-2 small text-muted">
              <div className="col-sm-6 d-flex align-items-center gap-2">
                <CheckIcon size={16} /> Cash on delivery available
              </div>
              <div className="col-sm-6 d-flex align-items-center gap-2">
                <CheckIcon size={16} /> Online payment with card
              </div>
              <div className="col-sm-6 d-flex align-items-center gap-2">
                <CheckIcon size={16} /> {inStock ? `${product.quantity} in stock` : "Out of stock"}
              </div>
              <div className="col-sm-6 d-flex align-items-center gap-2">
                <CheckIcon size={16} /> Ships from Mansoura
              </div>
            </div>
          </div>
        </div>

        <section className="mt-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="section-title mb-0">
              Reviews {reviewsMeta.total > 0 && <span className="text-muted">({reviewsMeta.total})</span>}
            </h2>
          </div>

          <div className="row g-4">
            <div className="col-lg-7">
              {reviews.length === 0 && (
                <p className="text-muted">No reviews yet. Be the first to review this product.</p>
              )}

              {reviews.map((review) => (
                <div className="review-card" key={review._id}>
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <span className="avatar-circle">
                      {(review.user?.name || "U").charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <div className="fw-semibold small">{review.user?.name || "Customer"}</div>
                      <div className="text-muted" style={{ fontSize: ".75rem" }}>
                        {formatDate(review.createdAt)}
                      </div>
                    </div>
                    <div className="ms-auto">
                      <RatingStars value={review.rating} showValue={false} />
                    </div>
                  </div>
                  <p className="mb-0 small">{review.review}</p>
                </div>
              ))}

              {reviewsMeta.pages > 1 && (
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    disabled={reviewsMeta.page <= 1}
                    onClick={async () => {
                      const page = reviewsMeta.page - 1;
                      const { data } = await client.get(`/products/${id}/reviews`, {
                        params: { limit: 5, page },
                      });
                      setReviews(data?.data || []);
                      setReviewsMeta({
                        total: data?.results || 0,
                        page: data?.metadata?.currentPage || 1,
                        pages: data?.metadata?.numberOfPages || 1,
                      });
                    }}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    disabled={reviewsMeta.page >= reviewsMeta.pages}
                    onClick={async () => {
                      const page = reviewsMeta.page + 1;
                      const { data } = await client.get(`/products/${id}/reviews`, {
                        params: { limit: 5, page },
                      });
                      setReviews(data?.data || []);
                      setReviewsMeta({
                        total: data?.results || 0,
                        page: data?.metadata?.currentPage || 1,
                        pages: data?.metadata?.numberOfPages || 1,
                      });
                    }}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>

            <div className="col-lg-5">
              <div className="summary-card" style={{ position: "static" }}>
                <h6 className="fw-semibold mb-3">Write a review</h6>
                {isLoggedIn ? (
                  <form onSubmit={submitReview}>
                    <label className="form-label small" htmlFor="rating">
                      Rating
                    </label>
                    <select
                      id="rating"
                      className="form-select mb-3"
                      value={reviewForm.rating}
                      onChange={(event) =>
                        setReviewForm({ ...reviewForm, rating: event.target.value })
                      }
                    >
                      {[5, 4, 3, 2, 1].map((value) => (
                        <option key={value} value={value}>
                          {value} star{value > 1 ? "s" : ""}
                        </option>
                      ))}
                    </select>

                    <label className="form-label small" htmlFor="review">
                      Your review
                    </label>
                    <textarea
                      id="review"
                      className="form-control mb-3"
                      rows={3}
                      value={reviewForm.review}
                      onChange={(event) =>
                        setReviewForm({ ...reviewForm, review: event.target.value })
                      }
                      placeholder="What did you like about this product?"
                    />

                    <button
                      type="submit"
                      className="btn btn-fc w-100"
                      disabled={submittingReview}
                    >
                      {submittingReview ? "Sending..." : "Submit review"}
                    </button>
                  </form>
                ) : (
                  <>
                    <p className="text-muted small">
                      {user ? "Please login again to write a review." : "Login to share your opinion about this product."}
                    </p>
                    <Link
                      to="/login"
                      state={{ from: { pathname: `/products/${id}` } }}
                      className="btn btn-outline-fc w-100"
                    >
                      Login to review
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-5">
            <h2 className="section-title mb-3">You may also like</h2>
            <div className="row g-3">
              {related.map((item) => (
                <div className="col-6 col-md-3" key={item._id}>
                  <ProductCard product={item} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
