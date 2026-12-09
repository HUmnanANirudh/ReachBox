export interface ApiSuccess<T> {
  data: T;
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
