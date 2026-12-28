import React from 'react'

export default function Pagination({
  currentPage,
  totalPages,
  pageSize,
  totalItems,
  visibleCount,
  itemLabel = 'item',
  onPageChange
}) {
  const startItem = visibleCount > 0 ? (currentPage - 1) * pageSize + 1 : 0
  const endItem = Math.min(currentPage * pageSize, totalItems)

  return (
    <div className="table-pagination-footer">
      <span className="pagination-count-label">
        Menampilkan {startItem}-{endItem} dari {totalItems} {itemLabel}
      </span>

      <div className="pagination-buttons">
        <button
          type="button"
          className="btn-page-nav"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        >
          ← Sebelumnya
        </button>
        <button
          type="button"
          className="btn-page-nav"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        >
          Berikutnya →
        </button>
      </div>
    </div>
  )
}
