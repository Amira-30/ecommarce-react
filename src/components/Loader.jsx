export default function Loader({ label = "Loading..." }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-3">
      <div className="spinner-border text-success" role="status" aria-hidden="true" />
      <span className="text-muted small">{label}</span>
    </div>
  );
}
