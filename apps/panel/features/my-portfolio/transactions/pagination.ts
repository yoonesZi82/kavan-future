export type PaginationState = {
  page: number
  pageSize: number
}

/** Client-side slice. Seam for future server limit/offset. TODO(backend) */
export function paginateRows<T>(
  rows: T[],
  { page, pageSize }: PaginationState
): { pageRows: T[]; total: number; totalPages: number } {
  const total = rows.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize) || 1)
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize
  return {
    pageRows: rows.slice(start, start + pageSize),
    total,
    totalPages,
  }
}

export function toServerPaging({ page, pageSize }: PaginationState): {
  limit: number
  offset: number
} {
  return { limit: pageSize, offset: (page - 1) * pageSize }
}
