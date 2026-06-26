const { allowMethods, sendJson, sendError } = require("./_lib/http");

module.exports = async function handler(req, res) {
  if (!allowMethods(req, res, ["GET"])) return;

  try {
    sendJson(res, 200, {
      ok: true,
      runtime: "vercel-serverless",
    });
  } catch (error) {
    sendError(res, 500, error.message || "Gagal memuat health check.");
  }
};
