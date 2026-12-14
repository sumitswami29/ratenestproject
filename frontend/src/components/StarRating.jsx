export default function StarRating({ value = 0, interactive = false, onChange }) {
  return (
    <div className={`stars ${interactive ? "stars-interactive" : ""}`} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(star => (
        <button
          type="button"
          key={star}
          disabled={!interactive}
          className={star <= Number(value) ? "star filled" : "star"}
          onClick={() => onChange?.(star)}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
        >★</button>
      ))}
    </div>
  );
}
