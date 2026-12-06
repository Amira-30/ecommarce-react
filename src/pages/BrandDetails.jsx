import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import client from "../api/client";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import Pagination from "../components/Pagination";
import ProductCard from "../components/ProductCard";
import { imageUrl } from "../utils/format";

const PAGE_SIZE = 12;

export default function BrandDetails() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page") || 1));

  const [brand, setBrand] = useState(null);
  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const [brandRes, productsRes] = await Promise.all([
          client.get(`/brands/${id}`),
          client.get("/products", { params: { brand: id, page, limit: PAGE_SIZE } }),
        ]);
        if (!active) return;
        setBrand(brandRes.data?.data || null);
        setProducts(productsRes.data?.data || []);
        setTotalPages(productsRes.data?.metadata?.numberOfPages || 1);
        setTotalResults(productsRes.data?.results || 0);
      } catch (error) {
        if (!active) return;
        setBrand(null);
        setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id, page]);

  if (loading) return <Loader label="Loading brand..." />;

  if (!brand) {
    return (
      <div className="container py-5">
        <EmptyState
          title="Brand not found"
          message="This brand is no longer available."
          actionLabel="All brands"
          actionTo="/brands"
        />
      </div>
    );
  }

  return (
    <div className="page-wrap">
      <div className="container pt-4">
        <div className="breadcrumb-fc">
          <Link to="/">Home</Link> / <Link to="/brands">Brands</Link> /{" "}
          <span>{brand.name}</span>
        </div>

        <div className="d-flex align-items-center gap-3 mb-4 p-3 bg-white rounded-4 border">
          <div className="brand-tile" style={{ width: 110, height: 90, margin: 0 }}>
            <img src={imageUrl(brand.image)} alt={brand.name} />
          </div>
          <div>
            <h1 className="section-title mb-1">{brand.name}</h1>
            <p className="section-sub mb-0">
              {totalResults} product{totalResults === 1 ? "" : "s"} from this brand
            </p>
          </div>
        </div>

        {products.length === 0 ? (
          <EmptyState
            title="No products for this brand yet"
            message="Check back later or browse the full catalogue."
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
                setSearchParams({ page: String(nextPage) });
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
