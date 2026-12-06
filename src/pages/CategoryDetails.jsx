import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import client from "../api/client";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import Pagination from "../components/Pagination";
import ProductCard from "../components/ProductCard";
import { imageUrl } from "../utils/format";

const PAGE_SIZE = 12;

export default function CategoryDetails() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const subcategory = searchParams.get("subcategory") || "";
  const page = Math.max(1, Number(searchParams.get("page") || 1));

  const [category, setCategory] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadCategory() {
      setLoading(true);
      try {
        const [categoryRes, subcategoriesRes] = await Promise.all([
          client.get(`/categories/${id}`),
          client.get(`/categories/${id}/subcategories`),
        ]);
        if (!active) return;
        setCategory(categoryRes.data?.data || null);
        setSubcategories(subcategoriesRes.data?.data || []);
      } catch (error) {
        if (active) setCategory(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCategory();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoadingProducts(true);
      try {
        const params = { page, limit: PAGE_SIZE };
        if (subcategory) params.subcategory = subcategory;
        else params.category = id;

        const { data } = await client.get("/products", { params });
        if (!active) return;
        setProducts(data?.data || []);
        setTotalPages(data?.metadata?.numberOfPages || 1);
      } catch (error) {
        if (active) {
          setProducts([]);
          setTotalPages(1);
        }
      } finally {
        if (active) setLoadingProducts(false);
      }
    }

    loadProducts();
    return () => {
      active = false;
    };
  }, [id, subcategory, page]);

  function selectSubcategory(value) {
    const next = new URLSearchParams();
    if (value) next.set("subcategory", value);
    setSearchParams(next);
  }

  if (loading) return <Loader label="Loading category..." />;

  if (!category) {
    return (
      <div className="container py-5">
        <EmptyState
          title="Category not found"
          message="This category is no longer available."
          actionLabel="All categories"
          actionTo="/categories"
        />
      </div>
    );
  }

  const activeSubcategory = subcategories.find((item) => item._id === subcategory);

  return (
    <div className="page-wrap">
      <div className="container pt-4">
        <div className="breadcrumb-fc">
          <Link to="/">Home</Link> / <Link to="/categories">Categories</Link> /{" "}
          <span>{category.name}</span>
        </div>

        <div className="d-flex align-items-center gap-3 mb-4">
          <img
            src={imageUrl(category.image)}
            alt={category.name}
            style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 16 }}
          />
          <div>
            <h1 className="section-title mb-1">{category.name}</h1>
            <p className="section-sub mb-0">
              {subcategories.length} subcategories
              {activeSubcategory ? ` - showing ${activeSubcategory.name}` : ""}
            </p>
          </div>
        </div>

        {subcategories.length > 0 && (
          <div className="mb-4">
            <button
              type="button"
              className={`chip ${!subcategory ? "active" : ""}`}
              onClick={() => selectSubcategory("")}
            >
              All products
            </button>
            {subcategories.map((item) => (
              <button
                key={item._id}
                type="button"
                className={`chip ${subcategory === item._id ? "active" : ""}`}
                onClick={() => selectSubcategory(item._id)}
              >
                {item.name}
              </button>
            ))}
          </div>
        )}

        {loadingProducts ? (
          <Loader label="Loading products..." />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products in this category yet"
            message="Try another subcategory or browse all products."
            actionLabel="All products"
            actionTo="/products"
          />
        ) : (
          <>
            <div className="row g-3">
              {products.map((product) => (
                <div className="col-6 col-md-4 col-lg-3" key={product._id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
            <Pagination
              page={page}
              totalPages={totalPages}
              onChange={(nextPage) => {
                const next = new URLSearchParams(searchParams);
                next.set("page", String(nextPage));
                setSearchParams(next);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
