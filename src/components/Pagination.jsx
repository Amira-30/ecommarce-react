export default function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, start + 4);

  for (let index = start; index <= end; index += 1) {
    pages.push(index);
  }

  return (
    <nav className="d-flex justify-content-center mt-4" aria-label="Pagination">
      <ul className="pagination mb-0">
        <li className={`page-item ${page <= 1 ? "disabled" : ""}`}>
          <button
            type="button"
            className="page-link"
            onClick={() => page > 1 && onChange(page - 1)}
          >
            Previous
          </button>
        </li>
        {start > 1 && (
          <li className="page-item">
            <button type="button" className="page-link" onClick={() => onChange(1)}>
              1
            </button>
          </li>
        )}
        {start > 2 && (
          <li className="page-item disabled">
            <span className="page-link">...</span>
          </li>
        )}
        {pages.map((number) => (
          <li key={number} className={`page-item ${number === page ? "active" : ""}`}>
            <button type="button" className="page-link" onClick={() => onChange(number)}>
              {number}
            </button>
          </li>
        ))}
        {end < totalPages - 1 && (
          <li className="page-item disabled">
            <span className="page-link">...</span>
          </li>
        )}
        {end < totalPages && (
          <li className="page-item">
            <button type="button" className="page-link" onClick={() => onChange(totalPages)}>
              {totalPages}
            </button>
          </li>
        )}
        <li className={`page-item ${page >= totalPages ? "disabled" : ""}`}>
          <button
            type="button"
            className="page-link"
            onClick={() => page < totalPages && onChange(page + 1)}
          >
            Next
          </button>
        </li>
      </ul>
    </nav>
  );
}
