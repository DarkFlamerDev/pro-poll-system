import { loadState, addVote } from "./_store.js";

const OPTIONS = ["Happy Restaurant v24", "Wedding Card New Theme", "Telegram Bot", "SIP Calculator Pro"];

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" });
  const option = req.body?.option;
  if (!OPTIONS.includes(option)) return res.status(400).json({ message: "Galat option hai" });
  const state = await loadState();
  if (state.closed || !state.pollOpen) return res.status(403).json({ message: "Voting closed ⛔" });
  const ip = req.headers["x-forwarded-for"]?.split(",")[0] || req.socket?.remoteAddress || "unknown";
  if (state.votes.some((v) => v.ip === ip)) return res.status(403).json({ message: "You already voted 🚫" });
  await addVote(option, ip);
  res.status(200).json({ message: "Vote recorded 🚀" });
}
