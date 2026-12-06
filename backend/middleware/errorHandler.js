export function notFound(req, res, _next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(error, _req, res, _next) {
  console.error(error);

  if (error.name === "ValidationError") {
    const errors = Object.values(error.errors).map(item => item.message);
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid value supplied" });
  }
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: "Duplicate value" });
  }
  if (error.message === "Origin not allowed by CORS") {
    return res.status(403).json({ success: false, message: error.message });
  }
  res.status(500).json({ success: false, message: "Internal server error" });
}
