import { loadState, saveState } from "./_store.js";
export default async function handler(req, res) {
  const state = await loadState();
  state.pollOpen = false; state.closed = true;
  await saveState(state);
  res.json({ message: "Poll closed ⛔" });
}
