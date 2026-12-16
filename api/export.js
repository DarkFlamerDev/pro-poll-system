import { loadState } from "./_store.js";
export default async function handler(req, res) {
  const state = await loadState();
  res.json(state.votes);
}
