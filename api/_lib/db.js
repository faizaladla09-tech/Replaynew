const { getSupabase } = require("./supabase");
const { mapReplayRow, mapTokenRow, sanitizeReplay, nowIso } = require("./utils");

async function listPublishedReplays() {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("replays")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data.map(mapReplayRow).map(sanitizeReplay);
}

async function getReplayBySlug(slug) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("replays")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  return data ? mapReplayRow(data) : null;
}

async function listAllReplays() {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("replays")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data.map(mapReplayRow);
}

async function listAllTokens() {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("access_tokens")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data.map(mapTokenRow);
}

async function getValidToken(tokenValue) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("access_tokens")
    .select("*")
    .eq("token", tokenValue)
    .gt("expires_at", nowIso())
    .maybeSingle();

  if (error) throw error;
  return data ? mapTokenRow(data) : null;
}

async function insertReplay(payload) {
  const supabase = getSupabase();
  const insertData = {
    ...payload,
    created_at: nowIso(),
    updated_at: nowIso(),
  };

  const { data, error } = await supabase
    .from("replays")
    .insert(insertData)
    .select("*")
    .single();

  if (error) throw error;
  return mapReplayRow(data);
}

async function updateReplay(id, payload) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("replays")
    .update({
      ...payload,
      updated_at: nowIso(),
    })
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) throw error;
  return data ? mapReplayRow(data) : null;
}

async function deleteReplay(id) {
  const supabase = getSupabase();
  const { error } = await supabase.from("replays").delete().eq("id", id);
  if (error) throw error;
}

async function insertToken(payload) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("access_tokens")
    .insert({
      ...payload,
      created_at: nowIso(),
    })
    .select("*")
    .single();

  if (error) throw error;
  return mapTokenRow(data);
}

module.exports = {
  listPublishedReplays,
  getReplayBySlug,
  listAllReplays,
  listAllTokens,
  getValidToken,
  insertReplay,
  updateReplay,
  deleteReplay,
  insertToken,
};
