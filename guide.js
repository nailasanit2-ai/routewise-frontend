
const statusMessage = document.getElementById("statusMessage");
const filterForm = document.getElementById("filterForm");
const resetBtn = document.getElementById("resetBtn");
const guidesList = document.getElementById("guidesList");
const guideCount = document.getElementById("guideCount");
const bookmarkOnlyRow = document.getElementById("bookmarkOnlyRow");

const filterSearch = document.getElementById("filterSearch");
const filterCategory = document.getElementById("filterCategory");
const bookmarkedOnly = document.getElementById("bookmarkedOnly");

const currentUser = getUser();


let currentGuides = [];
let bookmarkedIds = [];

function showMessage(text, type = "success") {
  statusMessage.textContent = text;
  statusMessage.className = `alert ${type}`;
}


async function fetchCategories() {
  try {
    const data = await apiRequest("/guides/categories");

    data.categories.forEach((category) => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      filterCategory.appendChild(option);
    });
  } catch (error) {
    showMessage(error.message, "error");
  }
}

async function fetchBookmarkIds() {
  if (!currentUser) {
    bookmarkedIds = [];
    return;
  }

  try {
    const data = await apiRequest("/users/me/bookmarks");
    bookmarkedIds = data.guides.map((guide) => guide.id);
  } catch (error) {
    bookmarkedIds = [];
  }
}

async function fetchGuides() {
  const params = new URLSearchParams();

  if (filterSearch.value.trim()) params.append("q", filterSearch.value.trim());
  if (filterCategory.value) params.append("category", filterCategory.value);

  try {
    const data = await apiRequest(`/guides?${params.toString()}`);
    let guides = data.guides || [];

    if (bookmarkedOnly.checked) {
      guides = guides.filter((guide) => bookmarkedIds.includes(guide.id));
    }

    currentGuides = guides;
    guideCount.textContent = `${guides.length} GUIDE${guides.length === 1 ? "" : "S"}`;
    renderGuides(guides);
  } catch (error) {
    guidesList.innerHTML = `<p class="empty-state">Could not connect to server: ${escapeHtml(error.message)}</p>`;
  }
}

function renderGuides(guides) {
  if (guides.length === 0) {
    guidesList.innerHTML = `<p class="empty-state">No guides found. Try different filters.</p>`;
    return;
  }

  guidesList.innerHTML = "";

  guides.forEach((guide) => {
    const isBookmarked = bookmarkedIds.includes(guide.id);
    const item = document.createElement("div");
    item.className = "guide-item";

    
    const bookmarkButton = currentUser
      ? `<button class="btn btn-small ${isBookmarked ? "btn-saved" : "btn-outline"} btn-bookmark">${isBookmarked ? "Bookmarked" : "Bookmark"}</button>`
      : "";

    item.innerHTML = `
      <span class="mode-tag">${escapeHtml(guide.category)}</span>
      <h3>${escapeHtml(guide.title)}</h3>
      <p>${escapeHtml(guide.content)}</p>
      ${bookmarkButton}
    `;


    const bookmarkBtn = item.querySelector(".btn-bookmark");
    if (bookmarkBtn) {
      bookmarkBtn.addEventListener("click", () => toggleBookmark(guide.id));
    }

    guidesList.appendChild(item);
  });
}

async function toggleBookmark(guideId) {
  const alreadyBookmarked = bookmarkedIds.includes(guideId);

  try {
    await apiRequest(`/guides/${guideId}/bookmark`, {
      method: alreadyBookmarked ? "DELETE" : "POST"
    });

    if (alreadyBookmarked) {
      bookmarkedIds = bookmarkedIds.filter((id) => id !== guideId);
      showMessage("Bookmark removed.", "success");
    } else {
      bookmarkedIds.push(guideId);
      showMessage("Guide bookmarked!", "success");
    }

    fetchGuides();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

filterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  fetchGuides();
});

resetBtn.addEventListener("click", () => {
  filterForm.reset();
  fetchGuides();
});

async function init() {
  renderNav();

  if (currentUser) {
    bookmarkOnlyRow.classList.remove("hidden");
  }

  await fetchCategories();
  await fetchBookmarkIds();
  fetchGuides();
}

init();