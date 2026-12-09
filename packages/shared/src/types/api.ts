export interface ApiSuccess<T> {
  data: T;
}

/** One page of a list endpoint. `page` is clamped to the last page that exists. */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiError {
  error: {
    message: string;
    issues?: unknown;
  };
}

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
}
