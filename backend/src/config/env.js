const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not defined in the environment`);
  }
  return value;
}

function jwtSecret() {
  const secret = required("JWT_SECRET");
  if (secret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters long");
  }
  if (process.env.NODE_ENV === "production" && secret === "edumanager_dev_jwt_secret_change_in_production") {
    throw new Error("JWT_SECRET must be replaced with a unique production secret");
  }
  return secret;
}

function parseOrigins(value) {
  return String(value || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);
}

module.exports = {
  port: Number(process.env.PORT || process.env.BACKEND_PORT || 5001),
  mongodbUri: () => required("MONGODB_URI"),
  jwtSecret,
  adminUrl: process.env.ADMIN_URL || "http://localhost:3000",
  clientUrl: process.env.CLIENT_URL || "http://localhost:3001",
  allowedOrigins: parseOrigins(process.env.ALLOWED_ORIGINS),
};
