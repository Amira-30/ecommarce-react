import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  rePassword: "",
};

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { show: showToast } = useToast();

  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.name.trim().length < 3) return setError("Please enter your full name");
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError("Please enter a valid email");
    if (!/^[0-9+ ]{10,15}$/.test(form.phone.trim())) return setError("Please enter a valid phone number");
    if (form.password.length < 6) return setError("Password must be at least 6 characters");
    if (form.password !== form.rePassword) return setError("Passwords do not match");

    setLoading(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        rePassword: form.rePassword,
      });
      showToast("Account created successfully", "success");
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.friendlyMessage || "Could not create the account");
    } finally {
      setLoading(false);
    }
    return undefined;
  }

  return (
    <div className="page-wrap">
      <div className="container py-5">
        <div className="row g-4 justify-content-center align-items-stretch">
          <div className="col-lg-5 d-none d-lg-block">
            <div className="auth-side h-100 d-flex flex-column justify-content-center">
              <h2 className="fw-bold mb-3">Join FreshCart</h2>
              <p className="mb-4" style={{ color: "rgba(255,255,255,.9)" }}>
                Create an account to shop faster, save your wishlist and follow your
                orders from one place.
              </p>
              <ul className="list-unstyled small mb-0" style={{ color: "rgba(255,255,255,.9)" }}>
                <li className="mb-2">Cash on delivery or online payment</li>
                <li className="mb-2">Saved addresses for quick checkout</li>
                <li className="mb-2">Order history with payment status</li>
              </ul>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="auth-card">
              <h1 className="h4 fw-semibold mb-1">Create an account</h1>
              <p className="text-muted small mb-4">It takes less than a minute</p>

              {error && <div className="alert alert-danger py-2 small">{error}</div>}

              <form onSubmit={handleSubmit} noValidate>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label small" htmlFor="name">
                      Full name
                    </label>
                    <input
                      id="name"
                      className="form-control"
                      value={form.name}
                      onChange={(event) => updateField("name", event.target.value)}
                      placeholder="Amira Abdelhamid"
                      autoComplete="name"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small" htmlFor="email">
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      className="form-control"
                      value={form.email}
                      onChange={(event) => updateField("email", event.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small" htmlFor="phone">
                      Phone
                    </label>
                    <input
                      id="phone"
                      className="form-control"
                      value={form.phone}
                      onChange={(event) => updateField("phone", event.target.value)}
                      placeholder="01012345678"
                      autoComplete="tel"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small" htmlFor="password">
                      Password
                    </label>
                    <input
                      id="password"
                      type="password"
                      className="form-control"
                      value={form.password}
                      onChange={(event) => updateField("password", event.target.value)}
                      placeholder="At least 6 characters"
                      autoComplete="new-password"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small" htmlFor="rePassword">
                      Confirm password
                    </label>
                    <input
                      id="rePassword"
                      type="password"
                      className="form-control"
                      value={form.rePassword}
                      onChange={(event) => updateField("rePassword", event.target.value)}
                      placeholder="Repeat your password"
                      autoComplete="new-password"
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-fc w-100 mt-4" disabled={loading}>
                  {loading ? "Creating account..." : "Create account"}
                </button>
              </form>

              <p className="text-center text-muted small mt-4 mb-0">
                Already have an account?{" "}
                <Link to="/login" className="text-fc fw-semibold">
                  Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
