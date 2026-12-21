// DOM Elements
const statusMessage = document.getElementById("statusMessage");
const savedTableBody = document.getElementById("savedTableBody");
const savedCount = document.getElementById("savedCount");

// Show a temporary feedback banner
function showMessage(text, type = "success") {
  statusMessage.textContent = text;
  statusMessage.className = `alert ${type}`;
}

// 1. READ MY SAVED ROUTES — GET /api/users/me/saved
async function fetchSavedRoutes() {
  try {
    const data = await apiRequest("/users/me/saved");
    const routes = data.routes || [];

    savedCount.textContent = `${routes.length} ROUTE${routes.length === 1 ? "" : "S"}`;
    renderSavedRoutes(routes);
  } catch (error) {
    savedTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">Could not load saved routes: ${escapeHtml(error.message)}</td>
      </tr>
    `;
  }
}

// Render saved route rows in the table
function renderSavedRoutes(routes) {
  if (routes.length === 0) {
    savedTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">You have no saved routes yet. Browse the <a href="index.html">route directory</a> and save some!</td>
      </tr>
    `;
    return;
  }

  savedTableBody.innerHTML = "";

  routes.forEach((route) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td><strong>${escapeHtml(route.origin)}</strong></td>
      <td>${escapeHtml(route.destination)}</td>
      <td>${escapeHtml(route.mode)}</td>
      <td>GH₵ ${Number(route.fare).toFixed(2)}</td>
      <td>${route.travel_time_mins} min</td>
      <td>${escapeHtml(route.peak_note) || "-"}</td>
      <td>
        <div class="actions-cell">
          <a class="btn btn-small btn-primary" href="route.html?id=${route.id}">Delays</a>
          <button class="btn btn-small btn-outline btn-remove">Remove</button>
        </div>
      </td>
    `;

    // Attach the click handler directly to this row's Remove button
    row.querySelector(".btn-remove").addEventListener("click", () => removeSaved(route.id));

    savedTableBody.appendChild(row);
  });
}

// 2. DELETE — DELETE /api/routes/:id/save
async function removeSaved(routeId) {
  try {
    await apiRequest(`/routes/${routeId}/save`, { method: "DELETE" });
    showMessage("Route removed from saved.", "success");
    fetchSavedRoutes();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

// Setup when the page opens
function init() {
  renderNav();

  // This page is for logged-in users only
  if (!getUser()) {
    window.location.href = "login.html";
    return;
  }

  fetchSavedRoutes();
}

init();