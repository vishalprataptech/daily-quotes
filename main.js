const QUOTE_API_URL =
  "https://prod-main-api-704464-00tre1p1erm.compute.instacloud-edge.com/api/v1/public/quotes/quote/random";

const cardEl = document.getElementById("quote-card");
const statusEl = document.getElementById("status");
const contentEl = document.getElementById("quote-content");
const authorEl = document.getElementById("quote-author");
const avatarEl = document.getElementById("author-avatar");
const slugEl = document.getElementById("quote-slug");
const tagsEl = document.getElementById("quote-tags");
const idEl = document.getElementById("quote-id");
const addedEl = document.getElementById("quote-added");
const modifiedEl = document.getElementById("quote-modified");
const nextBtn = document.getElementById("next-quote-btn");
const copyBtn = document.getElementById("copy-btn");
const copyLabel = document.getElementById("copy-label");
const themeToggleBtn = document.getElementById("theme-toggle");

const THEME_STORAGE_KEY = "commonplace-theme";

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  themeToggleBtn.setAttribute("aria-label", label);
  themeToggleBtn.setAttribute("title", label);
}

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    applyTheme(savedTheme);
    return;
  }
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(prefersDark ? "dark" : "light");
}

themeToggleBtn.addEventListener("click", () => {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const nextTheme = currentTheme === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  applyTheme(nextTheme);
});

function getInitials(name = "") {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "?"
  );
}

async function fetchData() {
  statusEl.hidden = true;
  statusEl.textContent = "";
  nextBtn.disabled = true;
  cardEl.classList.add("is-loading");

  try {
    const response = await fetch(QUOTE_API_URL, { method: "GET" });
    if (!response.ok) throw new Error(`HTTP error: ${response.status}`);

    const parsedData = await response.json();
    if (parsedData.statusCode !== 200 || !parsedData.data) {
      throw new Error("Fetch failed");
    }
    return parsedData;
  } catch (error) {
    console.error(error);
    statusEl.textContent = "Could not load quote. Please try again.";
    statusEl.hidden = false;
    return null;
  } finally {
    nextBtn.disabled = false;
    cardEl.classList.remove("is-loading");
  }
}

function renderQuote(payload) {
  if (!payload || !payload.data) return;

  const {
    author,
    authorSlug,
    content,
    dateAdded,
    dateModified,
    id,
    tags = [],
  } = payload.data;

  contentEl.textContent = `“${content}”`;
  authorEl.textContent = author;
  avatarEl.textContent = getInitials(author);
  slugEl.textContent = authorSlug.startsWith("@") ? authorSlug : `@${authorSlug}`;
  idEl.textContent = `#${id}`;
  addedEl.textContent = dateAdded;
  modifiedEl.textContent = dateModified;

  tagsEl.replaceChildren(
    ...tags.map((tag) => {
      const chip = document.createElement("span");
      chip.textContent = tag;
      return chip;
    })
  );
}

function loadQuote() {
  fetchData().then(renderQuote);
}

copyBtn.addEventListener("click", async () => {
  const textToCopy = `${contentEl.textContent} — ${authorEl.textContent}`;
  await navigator.clipboard.writeText(textToCopy);
  copyBtn.classList.add("copied");
  copyLabel.textContent = "Copied!";
  setTimeout(() => {
    copyBtn.classList.remove("copied");
    copyLabel.textContent = "Copy";
  }, 1800);
});

document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && document.activeElement !== nextBtn) {
    e.preventDefault();
    loadQuote();
  }
});

nextBtn.addEventListener("click", loadQuote);

initTheme();
loadQuote();