import { Link } from "react-router-dom";
import { CartIcon, LeafIcon } from "./Icons";

export default function Footer() {
  return (
    <footer className="fc-footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4 col-md-6">
            <Link to="/" className="fc-logo mb-3" style={{ color: "#fff" }}>
              <span className="logo-mark">
                <LeafIcon size={20} />
              </span>
              <span>
                Fresh<strong style={{ color: "#ff9ec4" }}>Cart</strong>
              </span>
            </Link>
            <p className="small mb-2" style={{ maxWidth: 320 }}>
              Your everyday online store. Fresh products, trusted brands and fast
              delivery, built as a React project for Route Academy.
            </p>
            <div className="d-flex align-items-center gap-2 small">
              <CartIcon size={18} />
              <span>Cash on delivery and online payment supported</span>
            </div>
          </div>

          <div className="col-lg-2 col-md-3 col-6">
            <h6>Shop</h6>
            <Link to="/products">All products</Link>
            <Link to="/categories">Categories</Link>
            <Link to="/brands">Brands</Link>
            <Link to="/wishlist">Wishlist</Link>
          </div>

          <div className="col-lg-2 col-md-3 col-6">
            <h6>Account</h6>
            <Link to="/login">Login</Link>
            <Link to="/register">Create account</Link>
            <Link to="/allorders">My orders</Link>
            <Link to="/change-password">Change password</Link>
          </div>

          <div className="col-lg-4 col-md-12">
            <h6>Contact</h6>
            <p className="small mb-1">Mansoura, Egypt</p>
            <p className="small mb-1">support@freshcart.local</p>
            <p className="small mb-0">Every day, 9:00 - 22:00</p>
          </div>
        </div>

        <div className="footer-bottom d-flex flex-wrap justify-content-between gap-2">
          <span>© {new Date().getFullYear()} FreshCart. All rights reserved.</span>
          <span>Built with React, React Router, Axios and Bootstrap.</span>
        </div>
      </div>
    </footer>
  );
}
