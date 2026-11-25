/** Shape returned by every paginated list endpoint of the backend. */
export interface Page<T> {
  items: T[]
  total: number
  skip: number
  limit: number
}

/** FastAPI validation error (HTTP 422). */
export interface ValidationErrorItem {
  loc: (string | number)[]
  msg: string
  type: string
}

/** FastAPI error body: `detail` is a string for our own errors, a list for 422. */
export interface ApiErrorBody {
  detail?: string | ValidationErrorItem[]
}
