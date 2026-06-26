const { requireAdmin } = require("../../_lib/auth");
const { getReplayBySlug, updateReplay, deleteReplay, listAllReplays } = require("../../_lib/db");
const { allowMethods, readBody, sendJson, sendError } = require("../../_lib/http");
const { slugify } = require("../../_lib/utils");

module.exports = async function handler(req, res) {
  if (!allowMethods(req, res, ["PUT", "DELETE"])) return;
  if (!requireAdmin(req, res)) return;

  try {
    const { id } = req.query;

    if (req.method === "DELETE") {
      const replays = await listAllReplays();
      const exists = replays.some((item) => item.id === id);
      if (!exists) {
        return sendError(res, 404, "Replay tidak ditemukan.");
      }

      await deleteReplay(id);
      return sendJson(res, 200, { success: true });
    }

    const replays = await listAllReplays();
    const current = replays.find((item) => item.id === id);

    if (!current) {
      return sendError(res, 404, "Replay tidak ditemukan.");
    }

    const body = await readBody(req);
    const updated = await updateReplay(id, {
      title: body.title?.trim() || current.title,
      slug: slugify(body.slug || body.title || current.slug),
      description:
        typeof body.description === "string" ? body.description.trim() : current.description,
      category: typeof body.category === "string" ? body.category.trim() : current.category,
      duration: typeof body.duration === "string" ? body.duration.trim() : current.duration,
      poster: typeof body.poster === "string" ? body.poster.trim() : current.poster,
      featured: typeof body.featured === "boolean" ? body.featured : current.featured,
      published: typeof body.published === "boolean" ? body.published : current.published,
      sources: Array.isArray(body.sources)
        ? body.sources
            .filter((item) => item.label && item.src)
            .map((item) => ({
              label: item.label.trim(),
              src: item.src.trim(),
            }))
        : current.sources,
    });

    sendJson(res, 200, updated);
  } catch (error) {
    sendError(res, 500, error.message || "Gagal memperbarui replay.");
  }
};
