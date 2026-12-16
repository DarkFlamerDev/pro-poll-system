// Turso (libSQL) storage over HTTP pipeline API.
const HOST = (process.env.TURSO_DATABASE_URL || "").replace("libsql://", "https://");
const TOKEN = process.env.TURSO_AUTH_TOKEN || "";
const POLL_ID = "darkflamer-next-project-1";
let ready = false;

async function sql(statements) {
  const res = await fetch(HOST + "/v2/pipeline", {
    method: "POST",
    headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify({
      requests: [
        ...statements.map((s) => ({
          type: "execute",
          stmt: { sql: s.sql, args: (s.args || []).map((a) => ({ type: "text", value: String(a) })) },
        })),
        { type: "close" },
      ],
    }),
  });
  const data = await res.json();
  const first = data.results?.[0];
  if (!res.ok || first?.type === "error") throw new Error(first?.error?.message || "Turso error " + res.status);
  return data.results.map((r) => r.response?.result);
}

async function ensure() {
  if (ready) return;
  await sql([
    { sql: "CREATE TABLE IF NOT EXISTS votes (id INTEGER PRIMARY KEY AUTOINCREMENT, option TEXT NOT NULL, ip TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL)" },
    { sql: "CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)" },
    { sql: "INSERT OR IGNORE INTO settings (key, value) VALUES ('pollOpen', 'true'), ('closed', 'false')" },
  ]);
  ready = true;
}

function rows(result) {
  if (!result) return [];
  const cols = result.cols.map((c) => c.name);
  return result.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]?.value])));
}

export async function loadState() {
  await ensure();
  const [settingsRes, votesRes] = await sql([
    { sql: "SELECT key, value FROM settings" },
    { sql: "SELECT option, ip, created_at FROM votes ORDER BY id" },
  ]);
  const s = Object.fromEntries(rows(settingsRes).map((r) => [r.key, r.value]));
  return {
    pollOpen: s.pollOpen !== "false",
    closed: s.closed === "true",
    pollId: POLL_ID,
    votes: rows(votesRes).map((v) => ({ option: v.option, ip: v.ip, createdAt: v.created_at })),
  };
}

export async function saveState(state) {
  await ensure();
  await sql([
    { sql: "INSERT INTO settings (key, value) VALUES ('pollOpen', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", args: [String(state.pollOpen)] },
    { sql: "INSERT INTO settings (key, value) VALUES ('closed', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", args: [String(state.closed)] },
  ]);
}

export async function addVote(option, ip) {
  await ensure();
  await sql([{ sql: "INSERT INTO votes (option, ip, created_at) VALUES (?, ?, ?)", args: [option, ip, new Date().toISOString()] }]);
}
