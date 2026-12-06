import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";
import Loader from "../components/Loader";
import { imageUrl } from "../utils/format";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const { data } = await client.get("/categories", { params: { limit: 50 } });
        if (active) setCategories(data?.data || []);
      } catch (error) {
        if (active) setCategories([]);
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
          <Link to="/">Home</Link> / <span>Categories</span>
        </div>

        <h1 className="section-title mb-1">All categories</h1>
        <p className="section-sub mb-4">Pick a category to see its products and subcategories</p>

        {loading ? (
          <Loader label="Loading categories..." />
        ) : (
          <div className="row g-3">
            {categories.map((category) => (
              <div className="col-6 col-md-4 col-lg-3" key={category._id}>
                <Link to={`/categories/${category._id}`} className="cat-tile">
                  <img src={imageUrl(category.image)} alt={category.name} loading="lazy" />
                  <span>{category.name}</span>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
