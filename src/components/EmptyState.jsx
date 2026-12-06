import { Link } from "react-router-dom";

export default function EmptyState({
  title = "Nothing here yet",
  message = "",
  actionLabel,
  actionTo,
}) {
  return (
    <div className="empty-box">
      <h5 className="fw-semibold mb-2">{title}</h5>
      {message && <p className="text-muted mb-3">{message}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-fc px-4">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
