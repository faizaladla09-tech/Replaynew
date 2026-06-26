const { listPublishedReplays } = require("../_lib/db");
const { allowMethods, sendJson, sendError } = require("../_lib/http");

module.exports = async function handler(req, res) {
  if (!allowMethods(req, res, ["GET"])) return;

  try {
    const replays = await listPublishedReplays();
    sendJson(res, 200, replays);
  } catch (error) {
    sendError(res, 500, error.message || "Gagal memuat daftar replay.");
  }
};
