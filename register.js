// DOM Elements
const registerForm = document.getElementById("registerForm");
const statusMessage = document.getElementById("statusMessage");
const submitBtn = document.getElementById("submitBtn");

// Form Inputs
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const homeAreaInput = document.getElementById("homeArea");
const workAreaInput = document.getElementById("workArea");

// Show a temporary feedback banner
function showMessage(text, type = "success") {
  statusMessage.textContent = text;
  statusMessage.className = `alert ${type}`;
}

// CREATE ACCOUNT — POST /api/auth/register
registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    password: passwordInput.value,
    homeArea: homeAreaInput.value.trim(),
    workOrCampusArea: workAreaInput.value.trim()
  };

  submitBtn.disabled = true;

  try {
    const data = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    // Log the new user in straight away, then go to the route directory
    saveSession(data.token, data.user);
    window.location.href = "index.html";
  } catch (error) {
    showMessage(error.message, "error");
    submitBtn.disabled = false;
  }
});

renderNav();