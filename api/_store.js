import { get, put } from "@vercel/blob";

const KEY = "poll-state.json";
const DEFAULTS = { pollOpen: true, closed: false, pollId: "darkflamer-next-project-1", votes: [] };

export async function loadState() {
  try {
    const res = await get(KEY, { access: "private" });
    if (!res || !res.stream) return { ...DEFAULTS };
    const text = await new Response(res.stream).text();
    return { ...DEFAULTS, ...JSON.parse(text) };
  } catch {
    return { ...DEFAULTS };
  }
}

export async function saveState(state) {
  await put(KEY, JSON.stringify(state), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}
