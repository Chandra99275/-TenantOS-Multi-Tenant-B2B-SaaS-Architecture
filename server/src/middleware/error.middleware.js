
import env from "../config/env.js";

// Custom application error
export class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);

    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// 404 route handler
export const notFound = (req, res, next) => {
  next(
    new ApiError(
      404,
      `Route not found: ${req.method} ${req.originalUrl}`
    )
  );
};

// Global error handler
export const errorHandler = (error, req, res, next) => {
  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || "Internal server error.";
  let errors = error.errors || [];

  // PostgreSQL unique constraint violation
  if (error.code === "23505") {
    statusCode = 409;
    message = "A record with this information already exists.";
  }

  // PostgreSQL foreign key violation
  if (error.code === "23503") {
    statusCode = 400;
    message = "Referenced record does not exist.";
  }

  // PostgreSQL not-null violation
  if (error.code === "23502") {
    statusCode = 400;
    message = "A required database field is missing.";
  }

  // PostgreSQL check constraint violation
  if (error.code === "23514") {
    statusCode = 400;
    message = "Database validation constraint failed.";
  }

  // PostgreSQL invalid UUID
  if (error.code === "22P02") {
    statusCode = 400;
    message = "Invalid identifier format.";
  }

  // Invalid JSON request body
  if (error.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON request body.";
  }

  // Invalid HTTP status fallback
  if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
    statusCode = 500;
  }

  if (statusCode >= 500) {
    console.error("Server Error:", error);
  }

  const response = {
    success: false,
    message:
      env.NODE_ENV === "production" && statusCode >= 500
        ? "Internal server error."
        : message,
  };

  if (errors.length > 0) {
    response.errors = errors;
  }

  if (env.NODE_ENV !== "production" && error.stack) {
    response.stack = error.stack;
  }

  return res.status(statusCode).json(response);
};

export default errorHandler;
