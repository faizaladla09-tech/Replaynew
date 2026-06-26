const { getReplayBySlug, getValidToken } = require("../_lib/db");
const { allowMethods, sendJson, sendError } = require("../_lib/http");

async function authorizeReplayAccess(replay, token) {
  if (!token) {
    return {
      allowed: false,
      message: "Token wajib diisi untuk membuka replay.",
    };
  }

  const tokenRecord = await getValidToken(token);
  if (!tokenRecord) {
    return {
      allowed: false,
      message: "Token tidak ditemukan atau sudah kedaluwarsa.",
    };
  }

  if (tokenRecord.type === "membership") {
    return {
      allowed: true,
      token: tokenRecord,
    };
  }

  if (tokenRecord.type === "replay" && tokenRecord.replayId === replay.id) {
    return {
      allowed: true,
      token: tokenRecord,
    };
  }

  return {
    allowed: false,
    message: "Token ini tidak punya akses ke replay tersebut.",
  };
}

module.exports = async function handler(req, res) {
  if (!allowMethods(req, res, ["GET"])) return;

  try {
    const { slug, token } = req.query;
    const replay = await getReplayBySlug(slug);

    if (!replay || !replay.published) {
      return sendError(res, 404, "Replay tidak ditemukan.");
    }

    const access = await authorizeReplayAccess(replay, token);
    if (!access.allowed) {
      return sendError(res, 403, access.message);
    }

    sendJson(res, 200, {
      id: replay.id,
      title: replay.title,
      slug: replay.slug,
      description: replay.description,
      poster: replay.poster,
      duration: replay.duration,
      category: replay.category,
      playerMode: "clean",
      watermark: false,
      provider: "html5-video",
      sources: replay.sources,
      accessType: access.token.type,
      accessExpiresAt: access.token.expiresAt,
    });
  } catch (error) {
    sendError(res, 500, error.message || "Gagal membuka replay.");
  }
};
