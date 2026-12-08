import type { Response } from "express";
import { randomUUID } from "crypto";

interface FieldError {
  field: string;
  message: string;
}

function envelope<T>(
  success: boolean,
  message: string,
  data: T | null,
  errors: FieldError[] | null,
  requestId: string
) {
  return {
    success,
    message,
    data,
    errors,
    timestamp: new Date().toISOString(),
    requestId,
  };
}

export function sendSuccess<T>(res: Response, data: T, message = "Success", statusCode = 200) {
  const requestId = (res.req.headers["x-request-id"] as string) || randomUUID();
  return res.status(statusCode).json(envelope(true, message, data, null, requestId));
}

export function sendError(
  res: Response,
  message: string,
  statusCode = 400,
  errors: FieldError[] | null = null
) {
  const requestId = (res.req.headers["x-request-id"] as string) || randomUUID();
  return res.status(statusCode).json(envelope(false, message, null, errors, requestId));
}
