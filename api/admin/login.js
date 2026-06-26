const { validateAdminCredentials, issueAdminToken, getAdminConfig } = require("../_lib/auth");
const { allowMethods, readBody, sendJson, sendError } = require("../_lib/http");

module.exports = async function handler(req, res) {
  if (!allowMethods(req, res, ["POST"])) return;

  try {
    const { username = "", password = "" } = await readBody(req);
    const valid = await validateAdminCredentials(username.trim(), password.trim());

    if (!valid) {
      return sendError(res, 401, "Username atau password salah.");
    }

    const token = issueAdminToken({
      username: username.trim(),
      role: "admin",
    });

    const config = getAdminConfig();
    sendJson(res, 200, {
      token,
      admin: {
        name: "Admin Replay",
        username: config.username,
      },
    });
  } catch (error) {
    sendError(res, 500, error.message || "Gagal login admin.");
  }
};
