// DOM Elements
const delayForm = document.getElementById("delayForm");
const loginPrompt = document.getElementById("loginPrompt");
const submitBtn = document.getElementById("submitBtn");
const statusMessage = document.getElementById("statusMessage");
const routeTitle = document.getElementById("routeTitle");
const routeMode = document.getElementById("routeMode");
const routeInfo = document.getElementById("routeInfo");
const delaysTableBody = document.getElementById("delaysTableBody");

// Form Inputs
const delayTypeInput = document.getElementById("delayType");
const noteInput = document.getElementById("note");

// The logged-in user (null if nobody is logged in)
const currentUser = getUser();

// The route id comes from the page address, e.g. route.html?id=3
const routeId = new URLSearchParams(window.location.search).get("id");

// Show a temporary feedback banner
function showMessage(text, type = "success") {
  statusMessage.textContent = text;
  statusMessage.className = `alert ${type}`;
}

// 1. READ ONE ROUTE — GET /api/routes/:id
async function fetchRoute() {
  try {
    const data = await apiRequest(`/routes/${routeId}`);
    const route = data.route;

    routeTitle.textContent = `${route.origin} to ${route.destination}`;
    routeMode.textContent = route.mode.toUpperCase();

    routeInfo.innerHTML = `
      <div class="info-box"><small>Typical Fare</small><strong>GH₵ ${Number(route.fare).toFixed(2)}</strong></div>
      <div class="info-box"><small>Travel Time</small><strong>${route.travel_time_mins} min</strong></div>
      <div class="info-box"><small>Peak-hour Note</small><strong>${escapeHtml(route.peak_note) || "-"}</strong></div>
    `;
  } catch (error) {
    routeTitle.textContent = "Route not found";
    showMessage(error.message, "error");
  }
}

// 2. READ DELAY UPDATES — GET /api/routes/:id/delays
async function fetchDelays() {
  try {
    const data = await apiRequest(`/routes/${routeId}/delays`);
    renderDelays(data.delays || []);
  } catch (error) {
    delaysTableBody.innerHTML = `
      <tr>
        <td colspan="4" class="empty-state">Could not load updates: ${escapeHtml(error.message)}</td>
      </tr>
    `;
  }
}

// Render delay rows in the table
function renderDelays(delays) {
  if (delays.length === 0) {
    delaysTableBody.innerHTML = `
      <tr>
        <td colspan="4" class="empty-state">No updates yet. Be the first to post one!</td>
      </tr>
    `;
    return;
  }

  delaysTableBody.innerHTML = "";

  delays.forEach((delay) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td><strong>${escapeHtml(delay.delay_type)}</strong></td>
      <td>${escapeHtml(delay.note) || "-"}</td>
      <td>${escapeHtml(delay.reported_by) || "Unknown"}</td>
      <td>${new Date(delay.created_at).toLocaleString()}</td>
    `;

    delaysTableBody.appendChild(row);
  });
}

// 3. CREATE — POST /api/routes/:id/delays
delayForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    delayType: delayTypeInput.value,
    note: noteInput.value.trim()
  };

  submitBtn.disabled = true;

  try {
    const data = await apiRequest(`/routes/${routeId}/delays`, {
      method: "POST",
      body: JSON.stringify(payload)
    });

    showMessage(data.message || "Update posted!", "success");
    delayForm.reset();
    fetchDelays();
  } catch (error) {
    showMessage(error.message, "error");
  }

  submitBtn.disabled = false;
});

// Setup when the page opens
function init() {
  renderNav();

  // A route page needs an id in the address
  if (!routeId) {
    routeTitle.textContent = "No route selected";
    showMessage("Please choose a route from the directory.", "error");
    delayForm.classList.add("hidden");
    return;
  }

  // Visitors can read updates, but only logged-in users can post them
  if (!currentUser) {
    delayForm.classList.add("hidden");
    loginPrompt.classList.remove("hidden");
  }

  fetchRoute();
  fetchDelays();
}

init();