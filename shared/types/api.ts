/** Every /api/v1 response — success or error — uses this envelope. */
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T | null;
  errors: ApiFieldError[] | null;
  timestamp: string; // ISO 8601
  requestId: string;
}

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface PaginatedData<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginationQuery {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  search?: string;
}
