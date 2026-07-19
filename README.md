# CP Tracker (MVP)

A small full-stack app that pulls a Codeforces user's rating history from the
public Codeforces API and displays it as a chart, with a table of contest-by-contest
rating changes.

This is a deliberately scoped-down version of a bigger planned project — the goal
is something you can actually finish and push to GitHub in a weekend, not the full
React + PostgreSQL + Redis version. Once this works, upgrading it (React frontend,
persistent storage, caching layer) is a natural next step and a good second commit
history to show.

## Stack

- **Backend:** Node.js + Express — proxies the Codeforces public API (avoids CORS
  issues), does simple in-memory caching, and serves the frontend as static files.
- **Frontend:** Plain HTML/CSS/JS + Chart.js (via CDN) — no build step required,
  so there's nothing to configure before it runs.

The backend serves the frontend directly (`express.static`), so the whole app is
a single deployable unit — one server, one deploy, no separate frontend host.

## Running it locally

```bash
cd backend
npm install
npm start
```

Then open **http://localhost:4000** in your browser — the same server serves
both the UI and the API.

**Try it**

Type a Codeforces handle (e.g. your own: `anshthapliyal72`) into the search box
and hit Track. You should see your rating history plotted as a line chart, plus
a table of every rated contest.

## API endpoints

| Endpoint | Description |
|---|---|
| `GET /api/user/:handle` | Basic profile info: rank, current/max rating, avatar |
| `GET /api/rating/:handle` | Full rating history: contest name, date, old/new rating, rank |
| `GET /api/health` | Health check |

## Pushing this to GitHub

```bash
cd cp-tracker-starter
git init
git add .
git commit -m "Initial CP Tracker MVP: rating history chart"
git branch -M main
git remote add origin https://github.com/Ansh-0710/cp-tracker.git
git push -u origin main
```

(Create the empty `cp-tracker` repo on GitHub first, or swap the remote URL for
whatever name you give it.)

## Continuous Integration

`.github/workflows/ci.yml` runs on every push/PR: installs dependencies, starts
the server, and checks that both `/api/health` and the static frontend actually
respond. It's a smoke test, not a full test suite — but it proves the app boots
and serves correctly on a clean machine, not just "on my laptop."

## Deploying (DigitalOcean App Platform, via GitHub Student Pack credit)

1. Claim the $200 DigitalOcean credit at education.github.com/pack (requires a
   *new* DigitalOcean account — existing accounts don't qualify).
2. In DigitalOcean, create an **App Platform** app → "Create App from GitHub" →
   select this repo.
3. Set the **source directory** to `backend`, build command to `npm install`,
   run command to `npm start`. App Platform auto-detects the Node.js buildpack.
4. Deploy. Every push to `main` redeploys automatically.
5. (Optional) Point your free Namecheap `.me` domain (also in the Student Pack)
   at the app once it's live, via App Platform's custom domain settings.

## Natural next steps (good follow-up commits)

- Swap the plain HTML/JS frontend for React (this is genuinely a good next
  learning step once you're comfortable with it)
- Add a Postgres table to store handles you've searched before, so repeat visits
  don't hit the Codeforces API again
- Add Redis caching in front of the Codeforces API calls instead of the
  in-memory `Map` used here (which resets every time the server restarts)
- Deploy it (Render, Railway, or similar free tier) so you have a live link,
  not just local code, to share
