const { getReplayBySlug } = require("../_lib/db");
const { sanitizeReplay } = require("../_lib/utils");
const { allowMethods, sendJson, sendError } = require("../_lib/http");

module.exports = async function handler(req, res) {
  if (!allowMethods(req, res, ["GET"])) return;

  try {
    const { slug } = req.query;
    const replay = await getReplayBySlug(slug);

    if (!replay || !replay.published) {
      return sendError(res, 404, "Replay tidak ditemukan.");
    }

    sendJson(res, 200, sanitizeReplay(replay));
  } catch (error) {
    sendError(res, 500, error.message || "Gagal memuat replay.");
  }
};
