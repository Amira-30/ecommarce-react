import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function ChangePassword() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { show: showToast } = useToast();

  const [form, setForm] = useState({
    currentPassword: "",
    password: "",
    rePassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.currentPassword) return setError("Enter your current password");
    if (form.password.length < 6) return setError("New password must be at least 6 characters");
    if (form.password !== form.rePassword) return setError("New passwords do not match");
    if (form.password === form.currentPassword) {
      return setError("The new password must be different from the current one");
    }

    setLoading(true);
    try {
      await client.put("/users/changeMyPassword", form);
      showToast("Password updated. Please login again.", "success");
      logout();
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.friendlyMessage || "Could not change the password");
    } finally {
      setLoading(false);
    }
    return undefined;
  }

  return (
    <div className="page-wrap">
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-6">
            <div className="auth-card">
              <h1 className="h4 fw-semibold mb-1">Change password</h1>
              <p className="text-muted small mb-4">
                Choose a strong password you do not use anywhere else.
              </p>

              {error && <div className="alert alert-danger py-2 small">{error}</div>}

              <form onSubmit={handleSubmit} noValidate>
                <label className="form-label small" htmlFor="currentPassword">
                  Current password
                </label>
                <input
                  id="currentPassword"
                  type="password"
                  className="form-control mb-3"
                  value={form.currentPassword}
                  onChange={(event) =>
                    setForm({ ...form, currentPassword: event.target.value })
                  }
                  autoComplete="current-password"
                />

                <label className="form-label small" htmlFor="password">
                  New password
                </label>
                <input
                  id="password"
                  type="password"
                  className="form-control mb-3"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  autoComplete="new-password"
                />

                <label className="form-label small" htmlFor="rePassword">
                  Confirm new password
                </label>
                <input
                  id="rePassword"
                  type="password"
                  className="form-control mb-3"
                  value={form.rePassword}
                  onChange={(event) => setForm({ ...form, rePassword: event.target.value })}
                  autoComplete="new-password"
                />

                <button type="submit" className="btn btn-fc w-100" disabled={loading}>
                  {loading ? "Saving..." : "Update password"}
                </button>
              </form>

              <p className="text-center text-muted small mt-4 mb-0">
                <Link to="/" className="text-fc">
                  Back to shopping
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
