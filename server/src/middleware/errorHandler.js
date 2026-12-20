export class AppError extends Error {
  constructor(message, statusCode = 500, code = "INTERNAL_ERROR", details) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    if (details !== undefined) {
      this.details = details;
    }
  }
}

export const notFoundHandler = (req, res, next) => {
  next(
    new AppError(
      `Route ${req.method} ${req.originalUrl} not found`,
      404,
      "NOT_FOUND"
    )
  );
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        message: err.message,
        code: err.code,
        ...(err.details ? { details: err.details } : {}),
      },
    });
  }

  if (err.name === "ValidationError") {
    const details = {};
    for (const [field, fieldError] of Object.entries(err.errors || {})) {
      details[field] =
        fieldError.name === "CastError"
          ? `Invalid value for ${field}`
          : fieldError.message;
    }
    return res.status(400).json({
      success: false,
      error: {
        message: "Validation failed",
        code: "VALIDATION_ERROR",
        details,
      },
    });
  }

  if (err.name === "CastError") {
    if (err.path === "_id" || err.kind === "ObjectId") {
      return res.status(400).json({
        success: false,
        error: {
          message: "Invalid subscription ID",
          code: "INVALID_ID",
        },
      });
    }

    return res.status(400).json({
      success: false,
      error: {
        message: "Validation failed",
        code: "VALIDATION_ERROR",
        details: {
          [err.path]: `Invalid value for ${err.path}`,
        },
      },
    });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      error: {
        message: "Malformed JSON request body",
        code: "INVALID_JSON",
      },
    });
  }

  if (process.env.NODE_ENV !== "production") {
    console.error("Unhandled server error:", err);
  }

  return res.status(500).json({
    success: false,
    error: {
      message: "Internal server error",
      code: "INTERNAL_ERROR",
    },
  });
};
