// DOM Elements
const loginForm = document.getElementById("loginForm");
const statusMessage = document.getElementById("statusMessage");
const submitBtn = document.getElementById("submitBtn");

// Form Inputs
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

// Show a temporary feedback banner
function showMessage(text, type = "success") {
  statusMessage.textContent = text;
  statusMessage.className = `alert ${type}`;
}

// LOGIN — POST /api/auth/login
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    email: emailInput.value.trim(),
    password: passwordInput.value
  };

  submitBtn.disabled = true;

  try {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    saveSession(data.token, data.user);

    // Admins go to the dashboard, everyone else to the route directory
    window.location.href = data.user.role === "admin" ? "admin.html" : "index.html";
  } catch (error) {
    showMessage(error.message, "error");
    submitBtn.disabled = false;
  }
});

renderNav();