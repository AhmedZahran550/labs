export interface AppError {
  statusCode: number;
  errorCode: string;
  message: string;
  errors?: { code: number; message: string }[];
}

export interface ErrorResponse extends AppError {
  timestamp?: string;
  path?: string;
  requestId?: string;
}
