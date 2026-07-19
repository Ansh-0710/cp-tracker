// Minimal backend for CP Tracker.
// Proxies the public Codeforces API so the frontend doesn't hit CORS issues,
// and does very light caching so we don't hammer the CF API on every refresh.

const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");
const path = require("path");

const app = express();
app.use(cors());

// Serve the frontend as static files, so the whole app is one deployable unit
// (no separate frontend host/build step needed).
const FRONTEND_DIR = path.join(__dirname, "..", "frontend");
app.use(express.static(FRONTEND_DIR));

const PORT = process.env.PORT || 4000;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const cache = new Map(); // handle -> { data, expiresAt }

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Codeforces API returned ${res.status}`);
  return res.json();
}

// GET /api/user/:handle -> basic profile info (rank, rating, avatar, etc.)
app.get("/api/user/:handle", async (req, res) => {
  const { handle } = req.params;
  try {
    const data = await fetchJSON(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`);
    if (data.status !== "OK") return res.status(404).json({ error: "Handle not found" });
    res.json(data.result[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/rating/:handle -> full rating history (used for the chart)
app.get("/api/rating/:handle", async (req, res) => {
  const { handle } = req.params;
  const cached = cache.get(handle);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json(cached.data);
  }
  try {
    const data = await fetchJSON(`https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`);
    if (data.status !== "OK") return res.status(404).json({ error: "Handle not found or no rated contests yet" });
    const history = data.result.map(c => ({
      contestName: c.contestName,
      date: new Date(c.ratingUpdateTimeSeconds * 1000).toISOString().slice(0, 10),
      oldRating: c.oldRating,
      newRating: c.newRating,
      rank: c.rank,
    }));
    cache.set(handle, { data: history, expiresAt: Date.now() + CACHE_TTL_MS });
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`CP Tracker backend running on http://localhost:${PORT}`));
