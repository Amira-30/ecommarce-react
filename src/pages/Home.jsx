import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";
import {
  ChevronRightIcon,
  ReturnIcon,
  ShieldIcon,
  SupportIcon,
  TruckIcon,
} from "../components/Icons";
import { imageUrl } from "../utils/format";

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const [categoriesRes, productsRes, brandsRes] = await Promise.all([
          client.get("/categories", { params: { limit: 8 } }),
          client.get("/products", { params: { limit: 8, sort: "-sold" } }),
          client.get("/brands", { params: { limit: 12 } }),
        ]);
        if (!active) return;
        setCategories(categoriesRes.data?.data || []);
        setProducts(productsRes.data?.data || []);
        setBrands(brandsRes.data?.data || []);
      } catch (error) {
        /* the sections simply stay empty if the API is unreachable */
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page-wrap">
      <div className="container pt-4">
        <section className="fc-hero mb-4">
          <span className="hero-pill">Fresh deals every day</span>
          <h1 className="mb-3">
            Everything you need,
            <br />
            delivered to your door.
          </h1>
          <p className="mb-4">
            Thousands of products from the brands you trust. Pay online or cash on
            delivery, and track every order from your account.
          </p>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/products" className="btn btn-light fw-semibold px-4" style={{ color: "#c22f61"}}>
              Shop now
            </Link>
            <Link to="/categories" className="btn btn-outline-light px-4">
              Browse categories
            </Link>
          </div>
        </section>

        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-end mb-3">
            <div>
              <h2 className="section-title mb-1">Shop by category</h2>
              <p className="section-sub mb-0">Find what you need faster</p>
            </div>
            <Link to="/categories" className="btn btn-sm btn-outline-fc">
              All categories
            </Link>
          </div>

          <div className="row g-3">
            {loading &&
              Array.from({ length: 6 }).map((_, index) => (
                <div className="col-6 col-md-4 col-lg-2" key={index}>
                  <div className="skeleton" style={{ height: 150 }} />
                </div>
              ))}

            {!loading &&
              categories.map((category) => (
                <div className="col-6 col-md-4 col-lg-2" key={category._id}>
                  <Link to={`/categories/${category._id}`} className="cat-tile">
                    <img src={imageUrl(category.image)} alt={category.name} loading="lazy" />
                    <span>{category.name}</span>
                  </Link>
                </div>
              ))}
          </div>
        </section>

        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-end mb-3">
            <div>
              <h2 className="section-title mb-1">Best sellers</h2>
              <p className="section-sub mb-0">The products everyone is buying</p>
            </div>
            <Link to="/products" className="btn btn-sm btn-outline-fc">
              View all
            </Link>
          </div>

          {loading ? (
            <Loader label="Loading products..." />
          ) : (
            <div className="row g-3">
              {products.map((product) => (
                <div className="col-6 col-md-4 col-lg-3" key={product._id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mb-5">
          <div className="row g-3">
            <div className="col-md-6 col-lg-3">
              <div className="feature-box">
                <span className="feature-icon">
                  <TruckIcon />
                </span>
                <div>
                  <h6 className="fw-semibold mb-1">Fast delivery</h6>
                  <p className="text-muted small mb-0">Free over 500 EGP</p>
                </div>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="feature-box">
                <span className="feature-icon">
                  <ShieldIcon />
                </span>
                <div>
                  <h6 className="fw-semibold mb-1">Secure payment</h6>
                  <p className="text-muted small mb-0">Online or cash on delivery</p>
                </div>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="feature-box">
                <span className="feature-icon">
                  <ReturnIcon />
                </span>
                <div>
                  <h6 className="fw-semibold mb-1">Easy returns</h6>
                  <p className="text-muted small mb-0">14 days return window</p>
                </div>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="feature-box">
                <span className="feature-icon">
                  <SupportIcon />
                </span>
                <div>
                  <h6 className="fw-semibold mb-1">Support</h6>
                  <p className="text-muted small mb-0">We answer every day</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-4">
          <div className="d-flex justify-content-between align-items-end mb-3">
            <div>
              <h2 className="section-title mb-1">Top brands</h2>
              <p className="section-sub mb-0">Original products, trusted sellers</p>
            </div>
            <Link to="/brands" className="btn btn-sm btn-outline-fc">
              All brands <ChevronRightIcon size={14} />
            </Link>
          </div>

          <div className="row g-3">
            {brands.map((brand) => (
              <div className="col-6 col-md-4 col-lg-2" key={brand._id}>
                <Link to={`/brands/${brand._id}`} className="brand-tile">
                  <img src={imageUrl(brand.image)} alt={brand.name} loading="lazy" />
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
