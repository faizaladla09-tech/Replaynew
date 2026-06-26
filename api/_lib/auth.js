const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getEnv, getRequiredEnv } = require("./config");
const { sendError } = require("./http");

function getAdminConfig() {
  return {
    username: getRequiredEnv("ADMIN_USERNAME"),
    password: getEnv("ADMIN_PASSWORD"),
    passwordHash: getEnv("ADMIN_PASSWORD_HASH"),
    jwtSecret: getRequiredEnv("APP_JWT_SECRET"),
  };
}

async function validateAdminCredentials(username, password) {
  const config = getAdminConfig();

  if (username !== config.username) {
    return false;
  }

  if (config.passwordHash) {
    return bcrypt.compare(password, config.passwordHash);
  }

  if (!config.password) {
    throw new Error("ADMIN_PASSWORD atau ADMIN_PASSWORD_HASH wajib diisi.");
  }

  return password === config.password;
}

function issueAdminToken(payload) {
  const { jwtSecret } = getAdminConfig();
  return jwt.sign(payload, jwtSecret, {
    expiresIn: "12h",
  });
}

function verifyAdminToken(token) {
  const { jwtSecret } = getAdminConfig();
  return jwt.verify(token, jwtSecret);
}

function extractBearerToken(req) {
  const header = req.headers.authorization || "";
  return header.replace("Bearer ", "").trim();
}

function requireAdmin(req, res) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      sendError(res, 401, "Akses admin ditolak.");
      return null;
    }

    return verifyAdminToken(token);
  } catch (_error) {
    sendError(res, 401, "Token admin tidak valid.");
    return null;
  }
}

module.exports = {
  getAdminConfig,
  validateAdminCredentials,
  issueAdminToken,
  requireAdmin,
};
