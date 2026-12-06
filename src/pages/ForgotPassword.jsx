import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import client from "../api/client";
import { useToast } from "../context/ToastContext";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { show: showToast } = useToast();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [passwords, setPasswords] = useState({ password: "", rePassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendCode(event) {
    event.preventDefault();
    setError("");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Please enter a valid email");
      return;
    }
    setLoading(true);
    try {
      await client.post("/auth/forgotPasswords", { email: email.trim() });
      showToast("A reset code was sent to your email", "success");
      setStep(2);
    } catch (err) {
      setError(err.friendlyMessage || "Could not send the reset code");
    } finally {
      setLoading(false);
    }
  }

  async function verifyCode(event) {
    event.preventDefault();
    setError("");
    if (resetCode.trim().length < 4) {
      setError("Enter the code you received by email");
      return;
    }
    setLoading(true);
    try {
      await client.post("/auth/verifyResetCode", { resetCode: resetCode.trim() });
      showToast("Code verified, choose a new password", "success");
      setStep(3);
    } catch (err) {
      setError(err.friendlyMessage || "The code is not correct or has expired");
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(event) {
    event.preventDefault();
    setError("");
    if (passwords.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (passwords.password !== passwords.rePassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await client.put("/auth/resetPassword", {
        email: email.trim(),
        newPassword: passwords.password,
      });
      showToast("Password changed, please login", "success");
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.friendlyMessage || "Could not change the password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-wrap">
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-6">
            <div className="auth-card">
              <h1 className="h4 fw-semibold mb-1">Forgot your password?</h1>
              <p className="text-muted small mb-4">
                {step === 1 && "Enter your email and we will send you a reset code."}
                {step === 2 && "Enter the 6 digit code we sent to your email."}
                {step === 3 && "Choose a new password for your account."}
              </p>

              {error && <div className="alert alert-danger py-2 small">{error}</div>}

              {step === 1 && (
                <form onSubmit={sendCode} noValidate>
                  <label className="form-label small" htmlFor="email">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    className="form-control mb-3"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                  />
                  <button type="submit" className="btn btn-fc w-100" disabled={loading}>
                    {loading ? "Sending..." : "Send reset code"}
                  </button>
                </form>
              )}

              {step === 2 && (
                <form onSubmit={verifyCode} noValidate>
                  <label className="form-label small" htmlFor="code">
                    Reset code
                  </label>
                  <input
                    id="code"
                    className="form-control mb-3"
                    value={resetCode}
                    onChange={(event) => setResetCode(event.target.value)}
                    placeholder="123456"
                    inputMode="numeric"
                  />
                  <button type="submit" className="btn btn-fc w-100" disabled={loading}>
                    {loading ? "Checking..." : "Verify code"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-link w-100 text-muted small mt-2"
                    onClick={() => setStep(1)}
                  >
                    Use another email
                  </button>
                </form>
              )}

              {step === 3 && (
                <form onSubmit={resetPassword} noValidate>
                  <label className="form-label small" htmlFor="password">
                    New password
                  </label>
                  <input
                    id="password"
                    type="password"
                    className="form-control mb-3"
                    value={passwords.password}
                    onChange={(event) =>
                      setPasswords({ ...passwords, password: event.target.value })
                    }
                    placeholder="At least 6 characters"
                  />

                  <label className="form-label small" htmlFor="rePassword">
                    Confirm new password
                  </label>
                  <input
                    id="rePassword"
                    type="password"
                    className="form-control mb-3"
                    value={passwords.rePassword}
                    onChange={(event) =>
                      setPasswords({ ...passwords, rePassword: event.target.value })
                    }
                    placeholder="Repeat the password"
                  />

                  <button type="submit" className="btn btn-fc w-100" disabled={loading}>
                    {loading ? "Saving..." : "Change password"}
                  </button>
                </form>
              )}

              <p className="text-center text-muted small mt-4 mb-0">
                <Link to="/login" className="text-fc">
                  Back to login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
