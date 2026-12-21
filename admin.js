
const statusMessage = document.getElementById("statusMessage");


const statTotalRoutes = document.getElementById("statTotalRoutes");
const statPendingRoutes = document.getElementById("statPendingRoutes");
const statDelays = document.getElementById("statDelays");
const statActive = document.getElementById("statActive");
const statUsers = document.getElementById("statUsers");


const tabRoutes = document.getElementById("tabRoutes");
const tabDelays = document.getElementById("tabDelays");
const tabGuides = document.getElementById("tabGuides");
const panelRoutes = document.getElementById("panelRoutes");
const panelDelays = document.getElementById("panelDelays");
const panelGuides = document.getElementById("panelGuides");


const routeStatusFilter = document.getElementById("routeStatusFilter");
const routesTableBody = document.getElementById("routesTableBody");
const routeEditCard = document.getElementById("routeEditCard");
const routeEditForm = document.getElementById("routeEditForm");
const cancelRouteEditBtn = document.getElementById("cancelRouteEditBtn");

const editOrigin = document.getElementById("editOrigin");
const editDestination = document.getElementById("editDestination");
const editMode = document.getElementById("editMode");
const editFare = document.getElementById("editFare");
const editTime = document.getElementById("editTime");
const editPeakNote = document.getElementById("editPeakNote");


const delaysTableBody = document.getElementById("delaysTableBody");


const guideForm = document.getElementById("guideForm");
const guideFormTitle = document.getElementById("guideFormTitle");
const guideModeBadge = document.getElementById("guideModeBadge");
const guideSubmitBtn = document.getElementById("guideSubmitBtn");
const cancelGuideEditBtn = document.getElementById("cancelGuideEditBtn");
const guidesTableBody = document.getElementById("guidesTableBody");

const guideTitleInput = document.getElementById("guideTitle");
const guideCategoryInput = document.getElementById("guideCategory");
const guideContentInput = document.getElementById("guideContent");


let editingRouteId = null;
let editingGuideId = null;


function showMessage(text, type = "success") {
  statusMessage.textContent = text;
  statusMessage.className = `alert ${type}`;
}


async function fetchStats() {
  try {
    const data = await apiRequest("/admin/stats");
    const stats = data.stats;

    statTotalRoutes.textContent = stats.total_routes;
    statPendingRoutes.textContent = stats.pending_routes;
    statDelays.textContent = stats.delay_updates_logged;
    statActive.textContent = stats.active_commuters;
    statUsers.textContent = stats.registered_users;
  } catch (error) {
    showMessage(error.message, "error");
  }
}


function showTab(name) {
  panelRoutes.classList.toggle("hidden", name !== "routes");
  panelDelays.classList.toggle("hidden", name !== "delays");
  panelGuides.classList.toggle("hidden", name !== "guides");

  tabRoutes.classList.toggle("active", name === "routes");
  tabDelays.classList.toggle("active", name === "delays");
  tabGuides.classList.toggle("active", name === "guides");
}

tabRoutes.addEventListener("click", () => showTab("routes"));
tabDelays.addEventListener("click", () => showTab("delays"));
tabGuides.addEventListener("click", () => showTab("guides"));


async function fetchRoutes() {
  const status = routeStatusFilter.value;
  const query = status ? `?status=${status}` : "";

  try {
    const data = await apiRequest(`/admin/routes${query}`);
    renderRoutes(data.routes || []);
  } catch (error) {
    routesTableBody.innerHTML = `
      <tr><td colspan="6" class="empty-state">Could not load routes: ${escapeHtml(error.message)}</td></tr>
    `;
  }
}

function renderRoutes(routes) {
  if (routes.length === 0) {
    routesTableBody.innerHTML = `
      <tr><td colspan="6" class="empty-state">No routes found.</td></tr>
    `;
    return;
  }

  routesTableBody.innerHTML = "";

  routes.forEach((route) => {
    const row = document.createElement("tr");

    
    const approveButton = route.status === "pending"
      ? `<button class="btn btn-small btn-primary btn-approve">Approve</button>`
      : "";

    row.innerHTML = `
      <td><strong>${escapeHtml(route.origin)}</strong> to ${escapeHtml(route.destination)}</td>
      <td>${escapeHtml(route.mode)}</td>
      <td>GH₵ ${Number(route.fare).toFixed(2)}</td>
      <td>${route.travel_time_mins} min</td>
      <td><span class="pill ${route.status}">${route.status.toUpperCase()}</span></td>
      <td>
        <div class="actions-cell">
          ${approveButton}
          <button class="btn btn-small btn-outline btn-edit">Edit</button>
          <button class="btn btn-small btn-secondary btn-delete">Delete</button>
        </div>
      </td>
    `;

    const approveBtn = row.querySelector(".btn-approve");
    if (approveBtn) {
      approveBtn.addEventListener("click", () => approveRoute(route.id));
    }
    row.querySelector(".btn-edit").addEventListener("click", () => startEditRoute(route));
    row.querySelector(".btn-delete").addEventListener("click", () => deleteRoute(route));

    routesTableBody.appendChild(row);
  });
}


async function approveRoute(routeId) {
  try {
    const data = await apiRequest(`/admin/routes/${routeId}/approve`, { method: "PATCH" });
    showMessage(data.message || "Route approved!", "success");
    fetchRoutes();
    fetchStats();
  } catch (error) {
    showMessage(error.message, "error");
  }
}


function startEditRoute(route) {
  editingRouteId = route.id;

  editOrigin.value = route.origin;
  editDestination.value = route.destination;
  editMode.value = route.mode;
  editFare.value = route.fare;
  editTime.value = route.travel_time_mins;
  editPeakNote.value = route.peak_note || "";

  routeEditCard.classList.remove("hidden");
  routeEditCard.scrollIntoView({ behavior: "smooth" });
}

function resetRouteEdit() {
  editingRouteId = null;
  routeEditForm.reset();
  routeEditCard.classList.add("hidden");
}

routeEditForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    origin: editOrigin.value.trim(),
    destination: editDestination.value.trim(),
    mode: editMode.value,
    fare: editFare.value,
    travelTimeMins: editTime.value,
    peakNote: editPeakNote.value.trim()
  };

  try {
    const data = await apiRequest(`/admin/routes/${editingRouteId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });

    showMessage(data.message || "Route updated!", "success");
    resetRouteEdit();
    fetchRoutes();
  } catch (error) {
    showMessage(error.message, "error");
  }
});

cancelRouteEditBtn.addEventListener("click", resetRouteEdit);
routeStatusFilter.addEventListener("change", fetchRoutes);


async function deleteRoute(route) {
  const confirmed = confirm(`Delete the route ${route.origin} to ${route.destination}? Its delay reports will be deleted too.`);
  if (!confirmed) return;

  try {
    const data = await apiRequest(`/admin/routes/${route.id}`, { method: "DELETE" });

    if (editingRouteId === route.id) {
      resetRouteEdit();
    }

    showMessage(data.message || "Route deleted.", "success");
    fetchRoutes();
    fetchDelays();
    fetchStats();
  } catch (error) {
    showMessage(error.message, "error");
  }
}


async function fetchDelays() {
  try {
    const data = await apiRequest("/admin/delays");
    renderDelays(data.delays || []);
  } catch (error) {
    delaysTableBody.innerHTML = `
      <tr><td colspan="7" class="empty-state">Could not load reports: ${escapeHtml(error.message)}</td></tr>
    `;
  }
}

function renderDelays(delays) {
  if (delays.length === 0) {
    delaysTableBody.innerHTML = `
      <tr><td colspan="7" class="empty-state">No delay reports yet.</td></tr>
    `;
    return;
  }

  delaysTableBody.innerHTML = "";

  delays.forEach((delay) => {
    const row = document.createElement("tr");
    if (delay.flagged) {
      row.classList.add("row-flagged");
    }

    row.innerHTML = `
      <td>${escapeHtml(delay.origin)} to ${escapeHtml(delay.destination)}</td>
      <td><strong>${escapeHtml(delay.delay_type)}</strong></td>
      <td>${escapeHtml(delay.note) || "-"}</td>
      <td>${escapeHtml(delay.reported_by) || "Unknown"}</td>
      <td>${new Date(delay.created_at).toLocaleString()}</td>
      <td>${delay.flagged ? '<span class="pill flagged">FLAGGED</span>' : '<span class="pill approved">VISIBLE</span>'}</td>
      <td>
        <div class="actions-cell">
          <button class="btn btn-small btn-outline btn-flag">${delay.flagged ? "Unflag" : "Flag"}</button>
          <button class="btn btn-small btn-secondary btn-delete">Delete</button>
        </div>
      </td>
    `;

    row.querySelector(".btn-flag").addEventListener("click", () => toggleFlag(delay.id));
    row.querySelector(".btn-delete").addEventListener("click", () => deleteDelay(delay.id));

    delaysTableBody.appendChild(row);
  });
}

// 7. FLAG / UNFLAG — PATCH /api/admin/delays/:id/flag
async function toggleFlag(delayId) {
  try {
    const data = await apiRequest(`/admin/delays/${delayId}/flag`, { method: "PATCH" });
    showMessage(data.message || "Flag updated!", "success");
    fetchDelays();
  } catch (error) {
    showMessage(error.message, "error");
  }
}


async function deleteDelay(delayId) {
  const confirmed = confirm("Delete this delay report?");
  if (!confirmed) return;

  try {
    const data = await apiRequest(`/admin/delays/${delayId}`, { method: "DELETE" });
    showMessage(data.message || "Delay report deleted.", "success");
    fetchDelays();
    fetchStats();
  } catch (error) {
    showMessage(error.message, "error");
  }
}


async function fetchGuides() {
  try {
    const data = await apiRequest("/guides");
    renderGuides(data.guides || []);
  } catch (error) {
    guidesTableBody.innerHTML = `
      <tr><td colspan="4" class="empty-state">Could not load guides: ${escapeHtml(error.message)}</td></tr>
    `;
  }
}

function renderGuides(guides) {
  if (guides.length === 0) {
    guidesTableBody.innerHTML = `
      <tr><td colspan="4" class="empty-state">No guides yet. Add one using the form above!</td></tr>
    `;
    return;
  }

  guidesTableBody.innerHTML = "";

  guides.forEach((guide) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td><strong>${escapeHtml(guide.title)}</strong></td>
      <td>${escapeHtml(guide.category)}</td>
      <td>${escapeHtml(guide.content.length > 90 ? guide.content.slice(0, 90) + "..." : guide.content)}</td>
      <td>
        <div class="actions-cell">
          <button class="btn btn-small btn-outline btn-edit">Edit</button>
          <button class="btn btn-small btn-secondary btn-delete">Delete</button>
        </div>
      </td>
    `;

    row.querySelector(".btn-edit").addEventListener("click", () => startEditGuide(guide));
    row.querySelector(".btn-delete").addEventListener("click", () => deleteGuide(guide));

    guidesTableBody.appendChild(row);
  });
}


guideForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    title: guideTitleInput.value.trim(),
    category: guideCategoryInput.value.trim(),
    content: guideContentInput.value.trim()
  };

  try {
    let data;

    if (editingGuideId) {
      data = await apiRequest(`/admin/guides/${editingGuideId}`, {
        method: "PUT",
        body: JSON.stringify(payload)
      });
    } else {
      data = await apiRequest("/admin/guides", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    }

    showMessage(data.message || "Saved!", "success");
    resetGuideForm();
    fetchGuides();
  } catch (error) {
    showMessage(error.message, "error");
  }
});


function startEditGuide(guide) {
  editingGuideId = guide.id;

  guideTitleInput.value = guide.title;
  guideCategoryInput.value = guide.category;
  guideContentInput.value = guide.content;

  guideFormTitle.textContent = "Edit Guide";
  guideModeBadge.textContent = "EDIT MODE";
  guideModeBadge.classList.add("editing");
  guideSubmitBtn.textContent = "Update Guide";
  cancelGuideEditBtn.classList.remove("hidden");
  guideForm.scrollIntoView({ behavior: "smooth" });
}


function resetGuideForm() {
  editingGuideId = null;
  guideForm.reset();

  guideFormTitle.textContent = "Add a Guide";
  guideModeBadge.textContent = "CREATE MODE";
  guideModeBadge.classList.remove("editing");
  guideSubmitBtn.textContent = "Add Guide";
  cancelGuideEditBtn.classList.add("hidden");
}

cancelGuideEditBtn.addEventListener("click", resetGuideForm);


async function deleteGuide(guide) {
  const confirmed = confirm(`Delete the guide "${guide.title}"?`);
  if (!confirmed) return;

  try {
    const data = await apiRequest(`/admin/guides/${guide.id}`, { method: "DELETE" });

    if (editingGuideId === guide.id) {
      resetGuideForm();
    }

    showMessage(data.message || "Guide deleted.", "success");
    fetchGuides();
  } catch (error) {
    showMessage(error.message, "error");
  }
}


function init() {
  renderNav();

  const user = getUser();

  // Only admins may see this page (the server checks this too)
  if (!user) {
    window.location.href = "login.html";
    return;
  }
  if (user.role !== "admin") {
    window.location.href = "index.html";
    return;
  }

  fetchStats();
  fetchRoutes();
  fetchDelays();
  fetchGuides();
}

init();