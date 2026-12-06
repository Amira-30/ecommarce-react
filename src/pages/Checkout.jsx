import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import client from "../api/client";
import EmptyState from "../components/EmptyState";
import { CheckIcon, TrashIcon } from "../components/Icons";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { formatPrice, imageUrl, productPrice } from "../utils/format";

const emptyForm = { name: "", phone: "", city: "", details: "", postalCode: "" };

export default function Checkout() {
  const navigate = useNavigate();
  const { items, cart, totalPrice, refreshCart } = useCart();
  const { show: showToast } = useToast();

  const [form, setForm] = useState(emptyForm);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [addresses, setAddresses] = useState([]);
  const [saveAddress, setSaveAddress] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [errors, setErrors] = useState({});

  const cartId = cart?._id;

  useEffect(() => {
    let active = true;

    async function loadAddresses() {
      try {
        const { data } = await client.get("/addresses");
        if (active) setAddresses(data?.data || []);
      } catch (error) {
        if (active) setAddresses([]);
      }
    }

    loadAddresses();
    return () => {
      active = false;
    };
  }, []);

  if (!items.length) {
    return (
      <div className="page-wrap">
        <div className="container pt-4">
          <h1 className="section-title mb-4">Checkout</h1>
          <EmptyState
            title="Your cart is empty"
            message="Add a product to your cart before checking out."
            actionLabel="Browse products"
            actionTo="/products"
          />
        </div>
      </div>
    );
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate() {
    const next = {};
    if (form.name.trim().length < 3) next.name = "Please enter your full name";
    if (!/^[0-9+ ]{10,15}$/.test(form.phone.trim())) next.phone = "Enter a valid phone number";
    if (form.city.trim().length < 2) next.city = "Enter your city";
    if (form.details.trim().length < 5) next.details = "Enter the street and building";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handlePlaceOrder(event) {
    event.preventDefault();
    if (!validate() || !cartId) return;

    setPlacing(true);
    const shippingAddress = {
      details: form.details.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      postalCode: form.postalCode.trim(),
    };

    try {
      if (saveAddress) {
        try {
          await client.post("/addresses", { ...shippingAddress, name: form.name.trim() });
        } catch (error) {
          /* saving the address is optional, never block the order */
        }
      }

      if (paymentMethod === "cash") {
        await client.post(`/orders/${cartId}`, { shippingAddress });
        await refreshCart();
        showToast("Order placed successfully. You will pay cash on delivery.", "success");
        navigate("/allorders", { replace: true });
      } else {
        const { data } = await client.post(
          `/orders/checkout-session/${cartId}?url=${encodeURIComponent(window.location.origin)}`,
          { shippingAddress }
        );
        const url = data?.session?.url;
        if (!url) throw new Error("The payment session was not created");
        window.location.assign(url);
      }
    } catch (error) {
      showToast(error.friendlyMessage || "Could not place the order", "danger");
    } finally {
      setPlacing(false);
    }
  }

  async function removeAddress(id) {
    try {
      await client.delete(`/addresses/${id}`);
      setAddresses((current) => current.filter((address) => address._id !== id));
      showToast("Address removed", "info");
    } catch (error) {
      showToast(error.friendlyMessage || "Could not remove the address", "danger");
    }
  }

  return (
    <div className="page-wrap">
      <div className="container pt-4">
        <div className="breadcrumb-fc">
          <Link to="/">Home</Link> / <Link to="/cart">Cart</Link> / <span>Checkout</span>
        </div>

        <h1 className="section-title mb-4">Checkout</h1>

        <form onSubmit={handlePlaceOrder} noValidate>
          <div className="row g-4">
            <div className="col-lg-7">
              {addresses.length > 0 && (
                <div className="summary-card mb-4" style={{ position: "static" }}>
                  <h6 className="fw-semibold mb-3">Saved addresses</h6>
                  {addresses.map((address) => (
                    <div
                      key={address._id}
                      className="d-flex align-items-start justify-content-between border rounded-3 p-2 mb-2"
                    >
                      <button
                        type="button"
                        className="btn btn-link text-start p-0 text-decoration-none text-dark"
                        onClick={() =>
                          setForm({
                            name: address.name || form.name,
                            phone: address.phone || "",
                            city: address.city || "",
                            details: address.details || "",
                            postalCode: address.postalCode || "",
                          })
                        }
                      >
                        <div className="fw-semibold small">{address.name}</div>
                        <div className="text-muted small">
                          {address.details}, {address.city} - {address.phone}
                        </div>
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-light text-danger"
                        onClick={() => removeAddress(address._id)}
                        aria-label="Delete address"
                      >
                        <TrashIcon size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="summary-card" style={{ position: "static" }}>
                <h6 className="fw-semibold mb-3">Shipping address</h6>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small" htmlFor="name">
                      Full name
                    </label>
                    <input
                      id="name"
                      className={`form-control ${errors.name ? "is-invalid" : ""}`}
                      value={form.name}
                      onChange={(event) => updateField("name", event.target.value)}
                      placeholder="Amira Abdelhamid"
                    />
                    {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small" htmlFor="phone">
                      Phone number
                    </label>
                    <input
                      id="phone"
                      className={`form-control ${errors.phone ? "is-invalid" : ""}`}
                      value={form.phone}
                      onChange={(event) => updateField("phone", event.target.value)}
                      placeholder="01012345678"
                    />
                    {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small" htmlFor="city">
                      City
                    </label>
                    <input
                      id="city"
                      className={`form-control ${errors.city ? "is-invalid" : ""}`}
                      value={form.city}
                      onChange={(event) => updateField("city", event.target.value)}
                      placeholder="Mansoura"
                    />
                    {errors.city && <div className="invalid-feedback">{errors.city}</div>}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small" htmlFor="postalCode">
                      Postal code (optional)
                    </label>
                    <input
                      id="postalCode"
                      className="form-control"
                      value={form.postalCode}
                      onChange={(event) => updateField("postalCode", event.target.value)}
                      placeholder="35511"
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small" htmlFor="details">
                      Street and building
                    </label>
                    <textarea
                      id="details"
                      className={`form-control ${errors.details ? "is-invalid" : ""}`}
                      rows={2}
                      value={form.details}
                      onChange={(event) => updateField("details", event.target.value)}
                      placeholder="12 El Gomhoria Street, building 4, floor 2"
                    />
                    {errors.details && <div className="invalid-feedback">{errors.details}</div>}
                  </div>

                  <div className="col-12">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="saveAddress"
                        checked={saveAddress}
                        onChange={(event) => setSaveAddress(event.target.checked)}
                      />
                      <label className="form-check-label small" htmlFor="saveAddress">
                        Save this address to my account
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="summary-card mt-4" style={{ position: "static" }}>
                <h6 className="fw-semibold mb-3">Payment method</h6>

                <label
                  className={`d-flex align-items-start gap-2 border rounded-3 p-3 mb-2 ${
                    paymentMethod === "cash" ? "border-success bg-fc-light" : ""
                  }`}
                >
                  <input
                    className="form-check-input mt-1"
                    type="radio"
                    name="payment"
                    value="cash"
                    checked={paymentMethod === "cash"}
                    onChange={() => setPaymentMethod("cash")}
                  />
                  <span>
                    <span className="fw-semibold d-block">Cash on delivery</span>
                    <span className="text-muted small">
                      Pay the courier when your order arrives.
                    </span>
                  </span>
                </label>

                <label
                  className={`d-flex align-items-start gap-2 border rounded-3 p-3 ${
                    paymentMethod === "online" ? "border-success bg-fc-light" : ""
                  }`}
                >
                  <input
                    className="form-check-input mt-1"
                    type="radio"
                    name="payment"
                    value="online"
                    checked={paymentMethod === "online"}
                    onChange={() => setPaymentMethod("online")}
                  />
                  <span>
                    <span className="fw-semibold d-block">Pay online with card</span>
                    <span className="text-muted small">
                      You will be redirected to the secure payment page.
                    </span>
                  </span>
                </label>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="summary-card">
                <h6 className="fw-semibold mb-3">Your order</h6>

                {items.map((item) => {
                  const product = item.product || {};
                  const price = Number(item.price) || productPrice(product);
                  return (
                    <div className="d-flex align-items-center gap-2 mb-2" key={item._id}>
                      <img
                        src={imageUrl(product.imageCover)}
                        alt={product.title}
                        className="order-thumb"
                      />
                      <div className="flex-grow-1">
                        <div className="small fw-semibold">{product.title}</div>
                        <div className="text-muted" style={{ fontSize: ".78rem" }}>
                          {item.count} x {formatPrice(price)}
                        </div>
                      </div>
                      <div className="small fw-semibold">
                        {formatPrice(price * item.count)}
                      </div>
                    </div>
                  );
                })}

                <div className="summary-line mt-3">
                  <span className="text-muted">Subtotal</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="summary-line">
                  <span className="text-muted">Shipping</span>
                  <span className="text-success">Free</span>
                </div>

                <div className="summary-total">
                  <span>Total</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>

                <button type="submit" className="btn btn-fc w-100 mt-3" disabled={placing}>
                  {placing ? (
                    <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                  ) : (
                    <>
                      <CheckIcon size={17} /> Place order
                    </>
                  )}
                </button>

                <p className="text-muted small mb-0 mt-3">
                  {paymentMethod === "cash"
                    ? "You will pay cash when the order is delivered."
                    : "Your cart will be saved while you complete the card payment."}
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
