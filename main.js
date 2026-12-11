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

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";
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
loadQuote();