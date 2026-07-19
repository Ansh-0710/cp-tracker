// Relative path: works locally (frontend now served by the same Express app)
// and once deployed, since frontend and API share the same origin.
const API_BASE = "";
let chart = null;

const input = document.getElementById("handle-input");
const btn = document.getElementById("search-btn");
const profileEl = document.getElementById("profile");
const errorEl = document.getElementById("error");
const tableEl = document.getElementById("history-table");

btn.addEventListener("click", () => loadHandle(input.value.trim()));
input.addEventListener("keydown", (e) => { if (e.key === "Enter") loadHandle(input.value.trim()); });

async function loadHandle(handle) {
  if (!handle) return;
  errorEl.textContent = "";
  profileEl.innerHTML = "";
  tableEl.innerHTML = "";

  try {
    const [userRes, ratingRes] = await Promise.all([
      fetch(`${API_BASE}/api/user/${encodeURIComponent(handle)}`),
      fetch(`${API_BASE}/api/rating/${encodeURIComponent(handle)}`),
    ]);

    if (!userRes.ok) throw new Error("Handle not found");
    const user = await userRes.json();
    const history = ratingRes.ok ? await ratingRes.json() : [];

    renderProfile(user);
    renderChart(history);
    renderTable(history);
  } catch (err) {
    errorEl.textContent = err.message;
  }
}

function renderProfile(user) {
  profileEl.innerHTML = `
    ${user.titlePhoto ? `<img src="${user.titlePhoto}" alt="${user.handle}" />` : ""}
    <div>
      <div class="rating">${user.handle} — ${user.rating ?? "unrated"} (${user.rank ?? "n/a"})</div>
      <div>Max rating: ${user.maxRating ?? "n/a"} (${user.maxRank ?? "n/a"})</div>
    </div>
  `;
}

function renderChart(history) {
  const ctx = document.getElementById("ratingChart");
  const labels = history.map(h => h.date);
  const data = history.map(h => h.newRating);

  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Rating",
        data,
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59,130,246,0.15)",
        tension: 0.2,
        fill: true,
        pointRadius: 3,
      }],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: "#94a3b8" }, grid: { color: "#334155" } },
        y: { ticks: { color: "#94a3b8" }, grid: { color: "#334155" } },
      },
    },
  });
}

function renderTable(history) {
  if (!history.length) return;
  const rows = history.slice().reverse().map(h => `
    <tr>
      <td>${h.date}</td>
      <td>${h.contestName}</td>
      <td>${h.oldRating} → ${h.newRating}</td>
      <td>${h.rank}</td>
    </tr>
  `).join("");
  tableEl.innerHTML = `
    <tr><th>Date</th><th>Contest</th><th>Rating change</th><th>Rank</th></tr>
    ${rows}
  `;
}
