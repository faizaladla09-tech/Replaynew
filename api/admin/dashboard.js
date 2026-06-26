const { requireAdmin } = require("../_lib/auth");
const { listAllReplays, listAllTokens } = require("../_lib/db");
const { allowMethods, sendJson, sendError } = require("../_lib/http");

function isTokenActive(token) {
  return new Date(token.expiresAt).getTime() > Date.now();
}

module.exports = async function handler(req, res) {
  if (!allowMethods(req, res, ["GET"])) return;
  if (!requireAdmin(req, res)) return;

  try {
    const [replays, tokens] = await Promise.all([listAllReplays(), listAllTokens()]);

    sendJson(res, 200, {
      stats: {
        totalReplays: replays.length,
        publishedReplays: replays.filter((item) => item.published).length,
        activeTokens: tokens.filter(isTokenActive).length,
        activeMemberships: tokens.filter(
          (item) => item.type === "membership" && isTokenActive(item)
        ).length,
      },
      replays,
      tokens,
    });
  } catch (error) {
    sendError(res, 500, error.message || "Gagal memuat dashboard admin.");
  }
};
