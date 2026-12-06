import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import {
  CartIcon,
  CloseIcon,
  HeartIcon,
  LeafIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from "./Icons";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/products", label: "Products" },
  { to: "/categories", label: "Categories" },
  { to: "/brands", label: "Brands" },
];

export default function Navbar() {
  const navigate = useNavigate();
  const { isLoggedIn, user, logout } = useAuth();
  const { numOfCartItems } = useCart();
  const { count: wishlistCount } = useWishlist();

  const [term, setTerm] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    function onClickOutside(event) {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    const value = term.trim();
    setMenuOpen(false);
    navigate(value ? `/products?keyword=${encodeURIComponent(value)}` : "/products");
  }

  function handleLogout() {
    logout();
    setAccountOpen(false);
    setMenuOpen(false);
    navigate("/");
  }

  return (
    <header className="fc-navbar">
      <div className="container">
        <div className="d-flex align-items-center justify-content-between py-2 gap-3">
          <Link to="/" className="fc-logo">
            <span className="logo-mark">
              <LeafIcon size={20} />
            </span>
            <span>
              Fresh<strong>Cart</strong>
            </span>
          </Link>

          <nav className="d-none d-lg-flex align-items-center gap-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `fc-nav-link ${isActive ? "active" : ""}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <form className="fc-search d-none d-md-flex" onSubmit={submitSearch}>
            <input
              type="search"
              placeholder="Search products, brands..."
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              aria-label="Search products"
            />
            <button type="submit" aria-label="Search">
              <SearchIcon size={16} />
            </button>
          </form>

          <div className="d-flex align-items-center gap-2">
            <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">
              <HeartIcon size={19} />
              {wishlistCount > 0 && <span className="icon-badge">{wishlistCount}</span>}
            </Link>

            <Link to="/cart" className="icon-btn" aria-label="Cart">
              <CartIcon size={19} />
              {numOfCartItems > 0 && (
                <span className="icon-badge">{numOfCartItems}</span>
              )}
            </Link>

            <div className="fc-dropdown-wrap" ref={accountRef}>
              <button
                type="button"
                className="icon-btn"
                aria-label="Account"
                onClick={() => setAccountOpen((open) => !open)}
              >
                <UserIcon size={19} />
              </button>

              {accountOpen && (
                <div className="fc-dropdown">
                  {isLoggedIn ? (
                    <>
                      <div className="dropdown-user">
                        <div className="fw-semibold small">{user?.name || "My account"}</div>
                        {user?.email && (
                          <div className="text-muted" style={{ fontSize: ".78rem" }}>
                            {user.email}
                          </div>
                        )}
                      </div>
                      <Link to="/allorders" onClick={() => setAccountOpen(false)}>
                        My orders
                      </Link>
                      <Link to="/wishlist" onClick={() => setAccountOpen(false)}>
                        Wishlist
                      </Link>
                      <Link to="/change-password" onClick={() => setAccountOpen(false)}>
                        Change password
                      </Link>
                      <button type="button" onClick={handleLogout}>
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" onClick={() => setAccountOpen(false)}>
                        Login
                      </Link>
                      <Link to="/register" onClick={() => setAccountOpen(false)}>
                        Create account
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className="icon-btn d-lg-none"
              aria-label="Menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <CloseIcon size={19} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="d-lg-none pb-3">
            <form className="fc-search d-flex mb-2" onSubmit={submitSearch}>
              <input
                type="search"
                placeholder="Search products, brands..."
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                aria-label="Search products"
              />
              <button type="submit" aria-label="Search">
                <SearchIcon size={16} />
              </button>
            </form>
            <div className="d-flex flex-column">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `fc-nav-link ${isActive ? "active" : ""}`
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </NavLink>
              ))}
              {!isLoggedIn && (
                <>
                  <NavLink to="/login" className="fc-nav-link" onClick={() => setMenuOpen(false)}>
                    Login
                  </NavLink>
                  <NavLink
                    to="/register"
                    className="fc-nav-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    Create account
                  </NavLink>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
