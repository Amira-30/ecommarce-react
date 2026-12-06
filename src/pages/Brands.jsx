import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";
import Loader from "../components/Loader";
import { imageUrl } from "../utils/format";

export default function Brands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const { data } = await client.get("/brands", { params: { limit: 50 } });
        if (active) setBrands(data?.data || []);
      } catch (error) {
        if (active) setBrands([]);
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
        <div className="breadcrumb-fc">
          <Link to="/">Home</Link> / <span>Brands</span>
        </div>

        <h1 className="section-title mb-1">All brands</h1>
        <p className="section-sub mb-4">Original products from the brands you trust</p>

        {loading ? (
          <Loader label="Loading brands..." />
        ) : (
          <div className="row g-3">
            {brands.map((brand) => (
              <div className="col-6 col-md-4 col-lg-3" key={brand._id}>
                <Link to={`/brands/${brand._id}`} className="brand-tile">
                  <img src={imageUrl(brand.image)} alt={brand.name} loading="lazy" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
