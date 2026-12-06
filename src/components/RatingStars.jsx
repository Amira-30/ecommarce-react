import { StarIcon } from "./Icons";

export default function RatingStars({ value = 0, count, showValue = true }) {
  const rating = Math.round(Number(value) || 0);

  return (
    <div className="rating">
      <span className="stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={star <= rating ? "" : "empty"}>
            <StarIcon size={13} filled={star <= rating} />
          </span>
        ))}
      </span>
      {showValue && <span className="fw-semibold">{Number(value || 0).toFixed(1)}</span>}
      {typeof count === "number" && <span className="count">({count})</span>}
    </div>
  );
}
