import { loadState } from "./_store.js";
export default async function handler(req, res) {
  const state = await loadState();
  res.json({ totalVotes: state.votes.length, closed: state.closed || false });
}
