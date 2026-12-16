import { loadState } from "./_store.js";
export default async function handler(req, res) {
  const state = await loadState();
  res.status(200).json({ pollOpen: state.pollOpen && !state.closed, pollId: state.pollId });
}
