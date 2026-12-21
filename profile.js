// DOM Elements
const profileForm = document.getElementById("profileForm");
const statusMessage = document.getElementById("statusMessage");
const submitBtn = document.getElementById("submitBtn");
const roleBadge = document.getElementById("roleBadge");

// Form Inputs
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const homeAreaInput = document.getElementById("homeArea");
const workAreaInput = document.getElementById("workArea");

// Show a temporary feedback banner
function showMessage(text, type = "success") {
  statusMessage.textContent = text;
  statusMessage.className = `alert ${type}`;
}

// 1. READ MY PROFILE — GET /api/users/me
async function fetchProfile() {
  try {
    const data = await apiRequest("/users/me");
    const user = data.user;

    nameInput.value = user.name;
    emailInput.value = user.email;
    homeAreaInput.value = user.home_area || "";
    workAreaInput.value = user.work_or_campus_area || "";
    roleBadge.textContent = user.role.toUpperCase();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

// 2. UPDATE — PUT /api/users/me
profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    name: nameInput.value.trim(),
    homeArea: homeAreaInput.value.trim(),
    workOrCampusArea: workAreaInput.value.trim()
  };

  submitBtn.disabled = true;

  try {
    const data = await apiRequest("/users/me", {
      method: "PUT",
      body: JSON.stringify(payload)
    });

    // Keep the saved login details in step with the new profile
    saveSession(getToken(), data.user);

    showMessage(data.message || "Profile updated!", "success");
  } catch (error) {
    showMessage(error.message, "error");
  }

  submitBtn.disabled = false;
});

// Setup when the page opens
function init() {
  renderNav();

  // This page is for logged-in users only
  if (!getUser()) {
    window.location.href = "login.html";
    return;
  }

  fetchProfile();
}

init();