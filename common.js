// Change this URL when you deploy your backend to Render
const API_BASE_URL = "http://localhost:5000/api";

// 1. SESSION HELPERS (the login token is kept in the browser)
function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch (error) {
    return null;
  }
}

function saveSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "login.html";
}

// 2. TALK TO THE BACKEND (adds the token automatically when logged in)
async function apiRequest(path, options = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });

  let data = {};
  try {
    data = await response.json();
  } catch (error) {
    // the response had no JSON body
  }

  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }

  return data;
}

// 3. STOP USER-TYPED TEXT FROM RUNNING AS CODE (used when we build tables later)
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text === null || text === undefined ? "" : text;
  return div.innerHTML;
}

// 4. NAVIGATION LINKS (changes depending on whether the user is logged in)
function renderNav() {
  const navLinks = document.getElementById("navLinks");
  if (!navLinks) return;

  const user = getUser();

  let links = `
    <a href="index.html">Routes</a>
    <a href="guide.html">Safety Guide</a>
  `;

  if (user) {
    links += `
      <a href="saved.html">Saved</a>
      <a href="profile.html">Profile</a>
    `;

    if (user.role === "admin") {
      links += `<a href="admin.html">Admin</a>`;
    }

    links += `<a href="#" id="logoutLink">Logout</a>`;
  } else {
    links += `
      <a href="login.html">Login</a>
      <a href="register.html">Register</a>
    `;
  }

  navLinks.innerHTML = links;

  const logoutLink = document.getElementById("logoutLink");
  if (logoutLink) {
    logoutLink.addEventListener("click", (event) => {
      event.preventDefault();
      logout();
    });
  }
}