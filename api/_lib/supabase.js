const { createClient } = require("@supabase/supabase-js");
const { getRequiredEnv } = require("./config");

let client;

function getSupabase() {
  if (!client) {
    client = createClient(
      getRequiredEnv("SUPABASE_URL"),
      getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY"),
      {
        auth: {
          persistSession: false,
        },
      }
    );
  }

  return client;
}

module.exports = {
  getSupabase,
};
