import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { show: showToast } = useToast();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const redirectTo = location.state?.from?.pathname || "/";

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password) {
      setError("Please fill in your email and password");
      return;
    }

    setLoading(true);
    try {
      await login(form.email.trim(), form.password);
      showToast("Welcome back!", "success");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.friendlyMessage || "Login failed, please check your details");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-wrap">
      <div className="container py-5">
        <div className="row g-4 justify-content-center align-items-stretch">
          <div className="col-lg-5 d-none d-lg-block">
            <div className="auth-side h-100 d-flex flex-column justify-content-center">
              <h2 className="fw-bold mb-3">Welcome back to FreshCart</h2>
              <p className="mb-4" style={{ color: "rgba(255,255,255,.9)" }}>
                Login to see your cart, wishlist and every order you placed.
              </p>
              <ul className="list-unstyled small mb-0" style={{ color: "rgba(255,255,255,.9)" }}>
                <li className="mb-2">Save your favourite products</li>
                <li className="mb-2">Checkout faster with saved addresses</li>
                <li className="mb-2">Track your orders and payment status</li>
              </ul>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="auth-card h-100 d-flex flex-column justify-content-center">
              <h1 className="h4 fw-semibold mb-1">Login</h1>
              <p className="text-muted small mb-4">Enter your account details</p>

              {error && <div className="alert alert-danger py-2 small">{error}</div>}

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label small" htmlFor="email">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    className="form-control"
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small" htmlFor="password">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    className="form-control"
                    value={form.password}
                    onChange={(event) => setForm({ ...form, password: event.target.value })}
                    placeholder="Your password"
                    autoComplete="current-password"
                  />
                </div>

                <div className="d-flex justify-content-between align-items-center mb-3">
                  <Link to="/forgot-password" className="small text-fc">
                    Forgot password?
                  </Link>
                </div>

                <button type="submit" className="btn btn-fc w-100" disabled={loading}>
                  {loading ? "Logging in..." : "Login"}
                </button>
              </form>

              <p className="text-center text-muted small mt-4 mb-0">
                New to FreshCart?{" "}
                <Link to="/register" className="text-fc fw-semibold">
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
