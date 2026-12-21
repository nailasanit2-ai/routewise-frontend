
const routeForm = document.getElementById("routeForm");
const loginPrompt = document.getElementById("loginPrompt");
const submitBtn = document.getElementById("submitBtn");
const statusMessage = document.getElementById("statusMessage");
const filterForm = document.getElementById("filterForm");
const resetBtn = document.getElementById("resetBtn");
const routesTableBody = document.getElementById("routesTableBody");
const routeCount = document.getElementById("routeCount");


const originInput = document.getElementById("origin");
const destinationInput = document.getElementById("destination");
const modeInput = document.getElementById("mode");
const fareInput = document.getElementById("fare");
const travelTimeInput = document.getElementById("travelTime");
const peakNoteInput = document.getElementById("peakNote");


const filterOrigin = document.getElementById("filterOrigin");
const filterDestination = document.getElementById("filterDestination");
const filterMode = document.getElementById("filterMode");
const filterMinFare = document.getElementById("filterMinFare");
const filterMaxFare = document.getElementById("filterMaxFare");


const currentUser = getUser();


let currentRoutes = [];
let savedRouteIds = [];


function showMessage(text, type = "success") {
  statusMessage.textContent = text;
  statusMessage.className = `alert ${type}`;
}

async function fetchSavedIds() {
  if (!currentUser) {
    savedRouteIds = [];
    return;
  }

  try {
    const data = await apiRequest("/users/me/saved");
    savedRouteIds = data.routes.map((route) => route.id);
  } catch (error) {
    savedRouteIds = [];
  }
}

async function fetchRoutes() {
  const params = new URLSearchParams();

  if (filterOrigin.value.trim()) params.append("origin", filterOrigin.value.trim());
  if (filterDestination.value.trim()) params.append("destination", filterDestination.value.trim());
  if (filterMode.value) params.append("mode", filterMode.value);
  if (filterMinFare.value) params.append("minFare", filterMinFare.value);
  if (filterMaxFare.value) params.append("maxFare", filterMaxFare.value);

  try {
    const data = await apiRequest(`/routes?${params.toString()}`);

    currentRoutes = data.routes || [];
    routeCount.textContent = `${currentRoutes.length} ROUTE${currentRoutes.length === 1 ? "" : "S"}`;
    renderRoutes(currentRoutes);
  } catch (error) {
    routesTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">Could not connect to server: ${escapeHtml(error.message)}</td>
      </tr>
    `;
  }
}

function renderRoutes(routes) {
  if (routes.length === 0) {
    routesTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">No routes found. Try different filters or add a route!</td>
      </tr>
    `;
    return;
  }

  routesTableBody.innerHTML = "";

  routes.forEach((route) => {
    const isSaved = savedRouteIds.includes(route.id);
    const row = document.createElement("tr");

    
    const saveButton = currentUser
      ? `<button class="btn btn-small ${isSaved ? "btn-saved" : "btn-outline"} btn-save">${isSaved ? "Saved" : "Save"}</button>`
      : "";

    row.innerHTML = `
      <td><strong>${escapeHtml(route.origin)}</strong></td>
      <td>${escapeHtml(route.destination)}</td>
      <td>${escapeHtml(route.mode)}</td>
      <td>GH₵ ${Number(route.fare).toFixed(2)}</td>
      <td>${route.travel_time_mins} min</td>
      <td>${escapeHtml(route.peak_note) || "-"}</td>
      <td>
        <div class="actions-cell">
          ${saveButton}
          <a class="btn btn-small btn-primary" href="route.html?id=${route.id}">Delays</a>
        </div>
      </td>
    `;

    
    const saveBtn = row.querySelector(".btn-save");
    if (saveBtn) {
      saveBtn.addEventListener("click", () => toggleSave(route.id));
    }

    routesTableBody.appendChild(row);
  });
}

async function toggleSave(routeId) {
  const alreadySaved = savedRouteIds.includes(routeId);

  try {
    await apiRequest(`/routes/${routeId}/save`, {
      method: alreadySaved ? "DELETE" : "POST"
    });

    if (alreadySaved) {
      savedRouteIds = savedRouteIds.filter((id) => id !== routeId);
      showMessage("Route removed from saved.", "success");
    } else {
      savedRouteIds.push(routeId);
      showMessage("Route saved!", "success");
    }

    renderRoutes(currentRoutes);
  } catch (error) {
    showMessage(error.message, "error");
  }
}

routeForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    origin: originInput.value.trim(),
    destination: destinationInput.value.trim(),
    mode: modeInput.value,
    fare: fareInput.value,
    travelTimeMins: travelTimeInput.value,
    peakNote: peakNoteInput.value.trim()
  };

  submitBtn.disabled = true;

  try {
    const data = await apiRequest("/routes", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    showMessage(data.message || "Route submitted!", "success");
    routeForm.reset();
    fetchRoutes();
  } catch (error) {
    showMessage(error.message, "error");
  }

  submitBtn.disabled = false;
});

filterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  fetchRoutes();
});

resetBtn.addEventListener("click", () => {
  filterForm.reset();
  fetchRoutes();
});


async function init() {
  renderNav();

  
  if (!currentUser) {
    routeForm.classList.add("hidden");
    loginPrompt.classList.remove("hidden");
  }

  await fetchSavedIds();
  fetchRoutes();
}

init();