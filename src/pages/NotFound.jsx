import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="page-wrap">
      <div className="container py-5 text-center">
        <h1 className="display-4 fw-bold text-fc mb-2">404</h1>
        <p className="text-muted mb-4">The page you are looking for does not exist.</p>
        <Link to="/" className="btn btn-fc px-4">
          Back to home
        </Link>
      </div>
    </div>
  );
}
