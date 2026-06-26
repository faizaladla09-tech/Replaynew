const crypto = require("crypto");
const { requireAdmin } = require("../../_lib/auth");
const { insertReplay } = require("../../_lib/db");
const { allowMethods, readBody, sendJson, sendError } = require("../../_lib/http");
const { slugify } = require("../../_lib/utils");

module.exports = async function handler(req, res) {
  if (!allowMethods(req, res, ["POST"])) return;
  if (!requireAdmin(req, res)) return;

  try {
    const body = await readBody(req);
    const title = body.title?.trim();

    if (!title) {
      return sendError(res, 400, "Judul replay wajib diisi.");
    }

    const replay = await insertReplay({
      id: crypto.randomUUID(),
      title,
      slug: slugify(body.slug || title),
      description: body.description?.trim() || "",
      category: body.category?.trim() || "General",
      duration: body.duration?.trim() || "-",
      poster: body.poster?.trim() || "",
      featured: Boolean(body.featured),
      published: body.published !== false,
      sources: Array.isArray(body.sources)
        ? body.sources
            .filter((item) => item.label && item.src)
            .map((item) => ({
              label: item.label.trim(),
              src: item.src.trim(),
            }))
        : [],
    });

    sendJson(res, 201, replay);
  } catch (error) {
    sendError(res, 500, error.message || "Gagal membuat replay.");
  }
};
