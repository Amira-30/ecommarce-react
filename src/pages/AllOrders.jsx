import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import Pagination from "../components/Pagination";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { decodeToken } from "../utils/auth";
import { formatDate, formatPrice, imageUrl } from "../utils/format";

const PAGE_SIZE = 10;

export default function AllOrders() {
  const { user, token } = useAuth();
  const { show: showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);

  const userId = user?.id || decodeToken(token)?.id;

  useEffect(() => {
    let active = true;

    async function load() {
      if (!userId) return;
      setLoading(true);
      try {
        const { data } = await client.get("/orders", {
          params: { user: userId, page, limit: PAGE_SIZE, sort: "-createdAt" },
        });
        if (!active) return;
        setOrders(data?.data || []);
        setTotalPages(data?.metadata?.numberOfPages || 1);
        setTotalResults(data?.results || 0);
      } catch (error) {
        if (!active) return;
        setOrders([]);
        showToast(error.friendlyMessage || "Could not load your orders", "danger");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [userId, page, showToast]);

  if (loading) return <Loader label="Loading your orders..." />;

  return (
    <div className="page-wrap">
      <div className="container pt-4">
        <div className="breadcrumb-fc">
          <Link to="/">Home</Link> / <span>My orders</span>
        </div>

        <h1 className="section-title mb-1">My orders</h1>
        <p className="section-sub mb-4">
          {totalResults} order{totalResults === 1 ? "" : "s"} placed with this account
        </p>

        {orders.length === 0 ? (
          <EmptyState
            title="You have no orders yet"
            message="When you place an order it will show up here with its payment status."
            actionLabel="Start shopping"
            actionTo="/products"
          />
        ) : (
          <>
            {orders.map((order) => (
              <div className="order-card" key={order._id}>
                <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
                  <div>
                    <div className="fw-semibold">
                      Order #{String(order._id).slice(-8).toUpperCase()}
                    </div>
                    <div className="text-muted small">
                      {formatDate(order.createdAt)} - {(order.cartItems || []).length}{" "}
                      {(order.cartItems || []).length === 1 ? "item" : "items"}
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className={`status-pill ${
                        order.paymentMethodType === "cash" ? "pending" : "paid"
                      }`}
                    >
                      {order.paymentMethodType === "cash" ? "Cash on delivery" : "Online payment"}
                    </span>
                    <span className={`status-pill ${order.isPaid ? "paid" : "pending"}`}>
                      {order.isPaid ? "Paid" : "Not paid"}
                    </span>
                    <span className={`status-pill ${order.isDelivered ? "paid" : "pending"}`}>
                      {order.isDelivered ? "Delivered" : "Processing"}
                    </span>
                  </div>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                  {(order.cartItems || []).slice(0, 6).map((item) => (
                    <img
                      key={item._id}
                      src={imageUrl(item.product?.imageCover)}
                      alt={item.product?.title || "Product"}
                      className="order-thumb"
                      title={item.product?.title}
                    />
                  ))}
                  {(order.cartItems || []).length > 6 && (
                    <span className="text-muted small">
                      +{order.cartItems.length - 6} more
                    </span>
                  )}
                </div>

                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <div className="text-muted small">
                    Deliver to: {order.shippingAddress?.details}, {order.shippingAddress?.city}
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    <span className="fw-bold">{formatPrice(order.totalOrderPrice)}</span>
                    <Link to={`/orders/${order._id}`} className="btn btn-sm btn-outline-fc">
                      Order details
                    </Link>
                  </div>
                </div>
              </div>
            ))}

            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
