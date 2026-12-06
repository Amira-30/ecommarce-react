import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import client from "../api/client";
import { fetchAllProducts, matchesKeyword } from "../api/products";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import Pagination from "../components/Pagination";
import ProductCard from "../components/ProductCard";
import { SearchIcon } from "../components/Icons";
import { useToast } from "../context/ToastContext";

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: "-sold", label: "Best selling" },
  { value: "price", label: "Price: low to high" },
  { value: "-price", label: "Price: high to low" },
  { value: "-ratingsAverage", label: "Top rated" },
  { value: "-createdAt", label: "Newest" },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { show: showToast } = useToast();

  const keyword = searchParams.get("keyword") || "";
  const category = searchParams.get("category") || "";
  const subcategory = searchParams.get("subcategory") || "";
  const brand = searchParams.get("brand") || "";
  const sort = searchParams.get("sort") || "-sold";
  const page = Math.max(1, Number(searchParams.get("page") || 1));

  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [searchTerm, setSearchTerm] = useState(keyword);

  useEffect(() => {
    setSearchTerm(keyword);
  }, [keyword]);

  useEffect(() => {
    let active = true;

    async function loadFilters() {
      try {
        const [categoriesRes, brandsRes] = await Promise.all([
          client.get("/categories", { params: { limit: 50 } }),
          client.get("/brands", { params: { limit: 50 } }),
        ]);
        if (!active) return;
        setCategories(categoriesRes.data?.data || []);
        setBrands(brandsRes.data?.data || []);
      } catch (error) {
        /* filters are optional */
      }
    }

    loadFilters();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      try {
        if (keyword.trim()) {
          // The API keyword filter returns nothing on this deployment, so the
          // search runs on the full catalogue in the browser.
          const all = await fetchAllProducts();
          if (!active) return;
          let filtered = all.filter((product) => matchesKeyword(product, keyword));
          if (brand) filtered = filtered.filter((item) => item.brand?._id === brand);
          if (category) filtered = filtered.filter((item) => item.category?._id === category);
          if (subcategory) {
            filtered = filtered.filter((item) =>
              (item.subcategory || []).some((sub) => sub._id === subcategory)
            );
          }

          const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
          const start = (page - 1) * PAGE_SIZE;
          setProducts(filtered.slice(start, start + PAGE_SIZE));
          setTotalPages(pages);
          setTotalResults(filtered.length);
        } else {
          const params = { page, limit: PAGE_SIZE, sort };
          if (brand) params.brand = brand;
          if (category) params.category = category;
          if (subcategory) params.subcategory = subcategory;

          const { data } = await client.get("/products", { params });
          if (!active) return;
          setProducts(data?.data || []);
          setTotalPages(data?.metadata?.numberOfPages || 1);
          setTotalResults(data?.results || 0);
        }
      } catch (error) {
        if (!active) return;
        setProducts([]);
        setTotalPages(1);
        setTotalResults(0);
        showToast(error.friendlyMessage || "Could not load the products", "danger");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      active = false;
    };
  }, [keyword, category, subcategory, brand, sort, page, showToast]);

  function updateParams(patch) {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (!("page" in patch)) next.delete("page");
    setSearchParams(next);
  }

  function submitSearch(event) {
    event.preventDefault();
    updateParams({ keyword: searchTerm.trim() });
  }

  const activeCategory = categories.find((item) => item._id === category);
  const activeBrand = brands.find((item) => item._id === brand);

  return (
    <div className="page-wrap">
      <div className="container pt-4">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
          <div>
            <h1 className="section-title mb-1">All products</h1>
            <p className="section-sub mb-0">
              {loading ? "Loading..." : `${totalResults} product${totalResults === 1 ? "" : "s"} found`}
            </p>
          </div>

          <div className="products-toolbar">
            <form className="fc-search" onSubmit={submitSearch}>
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
              />
              <button type="submit" aria-label="Search">
                <SearchIcon size={16} />
              </button>
            </form>

            <select
              className="form-select"
              style={{ maxWidth: 190, flex: "0 0 auto" }}
              value={sort}
              onChange={(event) => updateParams({ sort: event.target.value })}
              aria-label="Sort products"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {(keyword || category || brand || subcategory) && (
          <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
            {keyword && (
              <span className="chip active">
                Search: {keyword}
                <button
                  type="button"
                  className="btn-close btn-close-white ms-2"
                  style={{ fontSize: ".6rem" }}
                  onClick={() => updateParams({ keyword: "" })}
                  aria-label="Clear search"
                />
              </span>
            )}
            {activeCategory && (
              <span className="chip active">
                {activeCategory.name}
                <button
                  type="button"
                  className="btn-close btn-close-white ms-2"
                  style={{ fontSize: ".6rem" }}
                  onClick={() => updateParams({ category: "", subcategory: "" })}
                  aria-label="Clear category"
                />
              </span>
            )}
            {activeBrand && (
              <span className="chip active">
                {activeBrand.name}
                <button
                  type="button"
                  className="btn-close btn-close-white ms-2"
                  style={{ fontSize: ".6rem" }}
                  onClick={() => updateParams({ brand: "" })}
                  aria-label="Clear brand"
                />
              </span>
            )}
            <button
              type="button"
              className="btn btn-sm btn-link text-muted p-0"
              onClick={() => setSearchParams({})}
            >
              Clear all filters
            </button>
          </div>
        )}

        <div className="row g-4">
          <aside className="col-lg-3 order-2 order-lg-1">
            <div className="summary-card" style={{ position: "static" }}>
              <h6 className="fw-semibold mb-3">Categories</h6>
              <div className="d-flex flex-column gap-1 mb-3">
                <button
                  type="button"
                  className={`btn btn-sm text-start ${!category ? "btn-fc" : "btn-light"}`}
                  onClick={() => updateParams({ category: "", subcategory: "" })}
                >
                  All categories
                </button>
                {categories.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    className={`btn btn-sm text-start ${
                      category === item._id ? "btn-fc" : "btn-light"
                    }`}
                    onClick={() => updateParams({ category: item._id, subcategory: "" })}
                  >
                    {item.name}
                  </button>
                ))}
              </div>

              <h6 className="fw-semibold mb-2">Brand</h6>
              <select
                className="form-select form-select-sm"
                value={brand}
                onChange={(event) => updateParams({ brand: event.target.value })}
                aria-label="Filter by brand"
              >
                <option value="">All brands</option>
                {brands.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </aside>

          <div className="col-lg-9 order-1 order-lg-2">
            {loading ? (
              <Loader label="Loading products..." />
            ) : products.length === 0 ? (
              <EmptyState
                title="No products match your filters"
                message="Try another search term, or clear the filters to see everything."
                actionLabel="Clear filters"
                actionTo="/products"
              />
            ) : (
              <>
                <div className="row g-3">
                  {products.map((product) => (
                    <div className="col-6 col-md-4" key={product._id}>
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onChange={(nextPage) => {
                    updateParams({ page: nextPage });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              </>
            )}

            <div className="text-center mt-4">
              <Link to="/categories" className="btn btn-outline-fc btn-sm">
                Browse by category instead
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
