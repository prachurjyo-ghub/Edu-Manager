const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const env = require("./config/env");
const ApiError = require("./utils/ApiError");

const v1Routes = require("./routes/v1");
const { notFound } = require("./middlewares/v1/notFound.middleware");
const { errorHandler } = require("./middlewares/v1/error.middleware");

const app = express();
const trustedOrigins = new Set(
  [env.adminUrl, env.clientUrl, ...env.allowedOrigins].map((url) => url.replace(/\/$/, "")),
);

function isTrustedOrigin(origin) {
  return trustedOrigins.has(String(origin || "").replace(/\/$/, ""));
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 500,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many requests. Please try again later." },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { success: false, message: "Too many login attempts. Please try again later." },
});

function requireTrustedOrigin(req, _res, next) {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    next();
    return;
  }

  const origin = req.get("origin");
  if (process.env.NODE_ENV === "production" && (!origin || !isTrustedOrigin(origin))) {
    next(new ApiError(403, "Untrusted request origin"));
    return;
  }
  next();
}

app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || isTrustedOrigin(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/api/v1", apiLimiter);
app.use("/api/v1", requireTrustedOrigin);
app.use("/api/v1/auth", authLimiter);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "EduManager API is running",
  });
});

app.use("/api/v1", v1Routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
