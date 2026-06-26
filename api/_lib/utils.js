const crypto = require("crypto");

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function nowIso() {
  return new Date().toISOString();
}

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + Number(days || 0));
  return date.toISOString();
}

function randomToken(prefix = "RPL") {
  return `${prefix}-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
}

function sanitizeReplay(replay) {
  const sources = Array.isArray(replay.sources) ? replay.sources : [];
  return {
    ...replay,
    sourceCount: sources.length,
    resolutions: sources.map((item) => item.label),
  };
}

function mapReplayRow(row) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description || "",
    category: row.category || "General",
    duration: row.duration || "-",
    poster: row.poster || "",
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    sources: Array.isArray(row.sources) ? row.sources : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapTokenRow(row) {
  return {
    id: row.id,
    token: row.token,
    type: row.type,
    replayId: row.replay_id,
    issuedTo: row.issued_to,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  };
}

module.exports = {
  slugify,
  nowIso,
  addDays,
  randomToken,
  sanitizeReplay,
  mapReplayRow,
  mapTokenRow,
};
