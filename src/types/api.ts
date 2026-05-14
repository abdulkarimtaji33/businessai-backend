export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string; details?: unknown } };

export function ok<T>(data: T): Extract<ApiResponse<T>, { ok: true }> {
  return { ok: true, data };
}

export function fail(
  code: string,
  message: string,
  details?: unknown
): Extract<ApiResponse<never>, { ok: false }> {
  return { ok: false, error: { code, message, details } };
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
