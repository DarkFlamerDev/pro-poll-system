import { loadState } from "./_store.js";
export default async function handler(req, res) {
  const state = await loadState();
  const counts = {};
  for (const v of state.votes) counts[v.option] = (counts[v.option] || 0) + 1;
  res.status(200).json(Object.entries(counts).map(([_id, count]) => ({ _id, count })));
}
