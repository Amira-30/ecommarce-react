import { Link, useNavigate } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import { MinusIcon, PlusIcon, TrashIcon } from "../components/Icons";
import { useCart } from "../context/CartContext";
import { formatPrice, imageUrl, productPrice } from "../utils/format";

export default function Cart() {
  const navigate = useNavigate();
  const {
    items,
    totalPrice,
    loading,
    busyProductId,
    updateCount,
    removeFromCart,
    clearCart,
  } = useCart();

  if (loading) return <Loader label="Loading your cart..." />;

  if (!items.length) {
    return (
      <div className="page-wrap">
        <div className="container pt-4">
          <h1 className="section-title mb-4">Your cart</h1>
          <EmptyState
            title="Your cart is empty"
            message="Browse the catalogue and add the products you like."
            actionLabel="Start shopping"
            actionTo="/products"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap">
      <div className="container pt-4">
        <div className="breadcrumb-fc">
          <Link to="/">Home</Link> / <span>Cart</span>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="section-title mb-0">
            Your cart{" "}
            <span className="text-muted fs-6">
              ({items.length} {items.length === 1 ? "item" : "items"})
            </span>
          </h1>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={clearCart}>
            <TrashIcon size={15} /> Clear cart
          </button>
        </div>

        <div className="row g-4">
          <div className="col-lg-8">
            {items.map((item) => {
              const product = item.product || {};
              const price = Number(item.price) || productPrice(product);
              return (
                <div className="cart-row" key={item._id || product._id}>
                  <Link to={`/products/${product._id}`}>
                    <img src={imageUrl(product.imageCover)} alt={product.title} />
                  </Link>

                  <div className="flex-grow-1">
                    <Link to={`/products/${product._id}`} className="fw-semibold text-dark d-block">
                      {product.title}
                    </Link>
                    <div className="text-muted small">
                      {product.category?.name || "FreshCart"} - {formatPrice(price)} each
                    </div>
                  </div>

                  <div className="qty-box">
                    <button
                      type="button"
                      onClick={() => updateCount(product._id, item.count - 1)}
                      disabled={item.count <= 1 || busyProductId === product._id}
                      aria-label="Decrease quantity"
                    >
                      <MinusIcon />
                    </button>
                    <span>{item.count}</span>
                    <button
                      type="button"
                      onClick={() => updateCount(product._id, item.count + 1)}
                      disabled={busyProductId === product._id}
                      aria-label="Increase quantity"
                    >
                      <PlusIcon />
                    </button>
                  </div>

                  <div className="fw-semibold" style={{ minWidth: 90, textAlign: "right" }}>
                    {formatPrice(price * item.count)}
                  </div>

                  <button
                    type="button"
                    className="btn btn-sm btn-light text-danger"
                    onClick={() => removeFromCart(product._id)}
                    disabled={busyProductId === product._id}
                    aria-label="Remove item"
                  >
                    <TrashIcon size={16} />
                  </button>
                </div>
              );
            })}

            <Link to="/products" className="btn btn-outline-fc btn-sm mt-2">
              Continue shopping
            </Link>
          </div>

          <div className="col-lg-4">
            <div className="summary-card">
              <h6 className="fw-semibold mb-3">Order summary</h6>

              <div className="summary-line">
                <span className="text-muted">Subtotal</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="summary-line">
                <span className="text-muted">Shipping</span>
                <span className="text-success">Free</span>
              </div>
              <div className="summary-line">
                <span className="text-muted">Tax</span>
                <span>{formatPrice(0)}</span>
              </div>

              <div className="summary-total">
                <span>Total</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>

              <button
                type="button"
                className="btn btn-fc w-100 mt-3"
                onClick={() => navigate("/checkout")}
              >
                Proceed to checkout
              </button>

              <p className="text-muted small mb-0 mt-3">
                You can pay online with a card or cash on delivery.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
