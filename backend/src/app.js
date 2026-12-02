const express = require("express");
const mongoose = require("mongoose");
const helmet = require("helmet");
const cors = require("cors");
const AppError = require("./utils/AppError");
const authenticate = require("./middleware/auth");
const { authorizePicture, uploadDirectory } = require("./middleware/upload");
const { generalLimiter } = require("./middleware/rateLimits");
const requestLogger = require("./middleware/requestLogger");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const userRoutes = require("./routes/userRoutes");
const employeeRoutes = require("./routes/employeeRoutes");

const app = express();
app.disable("x-powered-by");
// Docker exposes the API directly. Trust a proxy only when explicitly configured.
app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS) || false);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(requestLogger);
app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        origin === (process.env.CORS_ORIGIN || "http://localhost:3000")
      )
        return callback(null, true);
      callback(
        new AppError(
          403,
          "ORIGIN_NOT_ALLOWED",
          "This browser origin is not allowed",
        ),
      );
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type"],
    exposedHeaders: ["Retry-After", "RateLimit", "RateLimit-Policy"],
    maxAge: 600,
  }),
);
app.use(express.json({ limit: "16kb" }));

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
    service: "COMP3123 Assignment 2 API",
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api", generalLimiter, (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
// Pictures remain private: ownership is checked before serving a static image.
app.use(
  "/uploads",
  generalLimiter,
  authenticate,
  authorizePicture,
  express.static(uploadDirectory, {
    dotfiles: "deny",
    index: false,
    fallthrough: false,
    setHeaders(res) {
      res.set("Cache-Control", "private, no-store");
    },
  }),
);
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/emp", employeeRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
