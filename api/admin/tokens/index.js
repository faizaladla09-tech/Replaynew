const crypto = require("crypto");
const { requireAdmin } = require("../../_lib/auth");
const { insertToken } = require("../../_lib/db");
const { allowMethods, readBody, sendJson, sendError } = require("../../_lib/http");
const { addDays, randomToken } = require("../../_lib/utils");

module.exports = async function handler(req, res) {
  if (!allowMethods(req, res, ["POST"])) return;
  if (!requireAdmin(req, res)) return;

  try {
    const body = await readBody(req);
    const daysValid = Number(body.daysValid || 30);
    const type = body.type === "replay" ? "replay" : "membership";

    if (type === "replay" && !body.replayId) {
      return sendError(res, 400, "Replay wajib dipilih untuk token replay.");
    }

    const tokenRecord = await insertToken({
      id: crypto.randomUUID(),
      token: body.token?.trim() || randomToken(type === "membership" ? "MEMBER30" : "REPLAY"),
      type,
      replay_id: type === "replay" ? body.replayId : null,
      issued_to: body.issuedTo?.trim() || "Pelanggan Baru",
      expires_at: addDays(daysValid),
    });

    sendJson(res, 201, tokenRecord);
  } catch (error) {
    sendError(res, 500, error.message || "Gagal membuat token.");
  }
};
