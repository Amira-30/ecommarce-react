import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import client from "../api/client";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import { formatDate, formatPrice, imageUrl } from "../utils/format";

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const { data } = await client.get(`/orders/${id}`);
        if (active) setOrder(data?.data || null);
      } catch (error) {
        if (active) setOrder(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Loader label="Loading order..." />;

  if (!order) {
    return (
      <div className="container py-5">
        <EmptyState
          title="Order not found"
          message="We could not find this order."
          actionLabel="My orders"
          actionTo="/allorders"
        />
      </div>
    );
  }

  const items = order.cartItems || [];
  const subtotal = items.reduce((total, item) => total + item.price * item.count, 0);

  return (
    <div className="page-wrap">
      <div className="container pt-4">
        <div className="breadcrumb-fc">
          <Link to="/">Home</Link> / <Link to="/allorders">My orders</Link> /{" "}
          <span>Order details</span>
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
          <div>
            <h1 className="section-title mb-1">
              Order #{String(order._id).slice(-8).toUpperCase()}
            </h1>
            <p className="section-sub mb-0">Placed on {formatDate(order.createdAt)}</p>
          </div>
          <div className="d-flex gap-2">
            <span className={`status-pill ${order.isPaid ? "paid" : "pending"}`}>
              {order.isPaid ? "Paid" : "Not paid"}
            </span>
            <span className={`status-pill ${order.isDelivered ? "paid" : "pending"}`}>
              {order.isDelivered ? "Delivered" : "Processing"}
            </span>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-8">
            <div className="summary-card" style={{ position: "static" }}>
              <h6 className="fw-semibold mb-3">Items</h6>

              {items.map((item) => (
                <div
                  className="d-flex align-items-center gap-3 border-bottom pb-2 mb-2"
                  key={item._id}
                >
                  <img
                    src={imageUrl(item.product?.imageCover)}
                    alt={item.product?.title || "Product"}
                    className="order-thumb"
                  />
                  <div className="flex-grow-1">
                    <Link
                      to={`/products/${item.product?._id}`}
                      className="fw-semibold text-dark small d-block"
                    >
                      {item.product?.title || "Product"}
                    </Link>
                    <div className="text-muted small">
                      {item.count} x {formatPrice(item.price)}
                    </div>
                  </div>
                  <div className="fw-semibold small">{formatPrice(item.price * item.count)}</div>
                </div>
              ))}

              <div className="summary-line">
                <span className="text-muted">Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="summary-line">
                <span className="text-muted">Shipping</span>
                <span>{formatPrice(order.shippingPrice)}</span>
              </div>
              <div className="summary-line">
                <span className="text-muted">Tax</span>
                <span>{formatPrice(order.taxPrice)}</span>
              </div>
              <div className="summary-total">
                <span>Total</span>
                <span>{formatPrice(order.totalOrderPrice)}</span>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="summary-card" style={{ position: "static" }}>
              <h6 className="fw-semibold mb-3">Shipping address</h6>
              <p className="small mb-1">{order.shippingAddress?.details}</p>
              <p className="small mb-1">{order.shippingAddress?.city}</p>
              {order.shippingAddress?.postalCode && (
                <p className="small mb-1">Postal code: {order.shippingAddress.postalCode}</p>
              )}
              <p className="small mb-0">Phone: {order.shippingAddress?.phone}</p>

              <hr />

              <h6 className="fw-semibold mb-2">Payment</h6>
              <p className="small mb-0">
                {order.paymentMethodType === "cash"
                  ? "Cash on delivery"
                  : "Online payment with card"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
