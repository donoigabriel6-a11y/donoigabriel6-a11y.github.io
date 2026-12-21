// Projects explorer — search, language filter, sorting and result counts.
// All three controls share one state object and re-apply together, so
// "rust offline" + "Most stars" behaves the way you'd expect.

const LANG_LABELS = {
  all: "All",
  rust: "Rust",
  cpp: "C++",
  csharp: "C#",
  python: "Python",
  c: "C",
  js: "JavaScript",
  ts: "TypeScript",
};

const SORT_MODES = new Set(["featured", "stars", "updated"]);

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Wrap query matches in <mark> inside a card's title or description.
// `original` is the pristine markup captured before any highlighting.
function highlightElement(el, original, tokens) {
  if (!el) return;
  el.innerHTML = original;
  if (tokens.length === 0) return;

  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join("|")})`, "gi");
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  textNodes.forEach((node) => {
    const text = node.nodeValue;
    pattern.lastIndex = 0;
    if (!text || !pattern.test(text)) return;

    pattern.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let last = 0;
    let match;
    while ((match = pattern.exec(text)) !== null) {
      if (match.index > last) {
        frag.appendChild(document.createTextNode(text.slice(last, match.index)));
      }
      const mark = document.createElement("mark");
      mark.className = "search-hit";
      mark.textContent = match[0];
      frag.appendChild(mark);
      last = match.index + match[0].length;
      if (match[0].length === 0) pattern.lastIndex++;
    }
    if (last < text.length) {
      frag.appendChild(document.createTextNode(text.slice(last)));
    }
    node.parentNode.replaceChild(frag, node);
  });
}

export function initProjectsFilter() {
  const grid = document.getElementById("projects-grid");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const cards = Array.from(document.querySelectorAll(".project-card"));

  if (!grid || filterButtons.length === 0 || cards.length === 0) return;

  const searchInput = document.getElementById("projects-search");
  const clearBtn = document.querySelector(".projects-search-clear");
  const sortSelect = document.getElementById("projects-sort");
  const countEl = document.querySelector("[data-projects-count]");
  const emptyEl = document.getElementById("projects-empty");
  const emptyText = emptyEl?.querySelector("[data-empty-text]");
  const resetBtn = emptyEl?.querySelector("[data-clear-filters]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Snapshot each card's searchable text + original title/description markup
  // so search highlighting can be applied and undone cleanly.
  const originals = new WeakMap();
  cards.forEach((card) => {
    const title = card.querySelector(".project-card-title");
    const desc = card.querySelector(".project-card-desc");
    originals.set(card, {
      title: title ? title.innerHTML : "",
      desc: desc ? desc.innerHTML : "",
    });
    card.dataset.search = (card.dataset.search || "").toLowerCase();
  });

  const state = { query: "", language: "all", sort: "featured" };

  // Restore state from the URL (?q=…&lang=…&sort=…) so filtered views are shareable.
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q") || "";
    const lang = params.get("lang") || "all";
    const sort = params.get("sort") || "featured";
    if (q.length <= 120) state.query = q;
    if (filterButtons.some((b) => b.dataset.filter === lang)) state.language = lang;
    if (SORT_MODES.has(sort)) state.sort = sort;
  } catch {
    /* URLSearchParams unavailable — keep defaults */
  }

  let interacted = state.query !== "" || state.language !== "all" || state.sort !== "featured";
  let debounce = 0;

  function sortCards() {
    const byFeatured = (a, b) => Number(a.dataset.index) - Number(b.dataset.index);
    const sorted = [...cards].sort((a, b) => {
      if (state.sort === "stars") {
        const d = (Number(b.dataset.starCount) || 0) - (Number(a.dataset.starCount) || 0);
        if (d) return d;
      } else if (state.sort === "updated") {
        const d = (Date.parse(b.dataset.pushed) || 0) - (Date.parse(a.dataset.pushed) || 0);
        if (d) return d;
      }
      return byFeatured(a, b);
    });
    // Re-append in the new order: moves the existing nodes (no re-render).
    const frag = document.createDocumentFragment();
    sorted.forEach((card) => frag.appendChild(card));
    grid.appendChild(frag);
  }

  function apply() {
    const tokens = state.query.toLowerCase().split(/\s+/).filter(Boolean);

    // Count query matches per language so the badges stay honest while searching.
    const counts = { all: 0 };
    cards.forEach((card) => {
      const hay = card.dataset.search || "";
      const matchesQuery = tokens.every((t) => hay.includes(t));
      card._matchesQuery = matchesQuery;
      if (matchesQuery) {
        counts.all++;
        counts[card.dataset.language] = (counts[card.dataset.language] || 0) + 1;
      }
    });

    filterButtons.forEach((btn) => {
      const f = btn.dataset.filter;
      const on = f === state.language;
      const n = counts[f] || 0;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", String(on));
      btn.classList.toggle("is-empty", n === 0 && f !== "all");
      const badge = btn.querySelector(".filter-count");
      if (badge) badge.textContent = n;
    });

    let shown = 0;
    cards.forEach((card) => {
      const visible =
        card._matchesQuery &&
        (state.language === "all" || card.dataset.language === state.language);
      const wasHidden = card.hidden;

      if (visible) {
        shown++;
        card.hidden = false;
        card.classList.add("revealed");
        if (wasHidden && !reduceMotion) {
          card.classList.remove("card-enter");
          void card.offsetWidth;
          card.classList.add("card-enter");
        }
      } else {
        card.hidden = true;
        card.classList.remove("card-enter");
      }
      if (interacted) card.style.transitionDelay = "0ms";

      const orig = originals.get(card);
      if (orig) {
        highlightElement(card.querySelector(".project-card-title"), orig.title, tokens);
        highlightElement(card.querySelector(".project-card-desc"), orig.desc, tokens);
      }
    });

    sortCards();

    // Result summary.
    if (countEl) {
      const total = cards.length;
      const untouched = tokens.length === 0 && state.language === "all";
      let text = untouched
        ? `Showing all ${total} projects`
        : `Showing ${shown} of ${total} project${total === 1 ? "" : "s"}`;
      const bits = [];
      if (state.language !== "all") bits.push(LANG_LABELS[state.language] || state.language);
      if (tokens.length) bits.push(`matching \u201c${state.query.trim()}\u201d`);
      if (bits.length) text += ` \u00b7 ${bits.join(" \u00b7 ")}`;
      countEl.textContent = text;
    }

    // Empty state.
    if (emptyEl) {
      emptyEl.hidden = shown > 0;
      if (shown === 0 && emptyText) {
        const lang = LANG_LABELS[state.language] || state.language;
        const q = state.query.trim();
        if (tokens.length && state.language !== "all") {
          emptyText.textContent = `No ${lang} projects match \u201c${q}\u201d.`;
        } else if (tokens.length) {
          emptyText.textContent = `No projects match \u201c${q}\u201d.`;
        } else if (state.language !== "all") {
          emptyText.textContent = `No public ${lang} projects yet.`;
        } else {
          emptyText.textContent = "No projects to show.";
        }
      }
    }
  }

  function syncUrl() {
    try {
      const params = new URLSearchParams();
      if (state.query.trim()) params.set("q", state.query.trim());
      if (state.language !== "all") params.set("lang", state.language);
      if (state.sort !== "featured") params.set("sort", state.sort);
      const qs = params.toString();
      const url = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
      window.history.replaceState(null, "", url);
    } catch {
      /* history API unavailable — filtering still works */
    }
  }

  function commitQuery(value) {
    state.query = value;
    interacted = true;
    apply();
    syncUrl();
  }

  if (searchInput) {
    searchInput.value = state.query;
    searchInput.addEventListener("input", () => {
      if (clearBtn) clearBtn.hidden = searchInput.value.length === 0;
      clearTimeout(debounce);
      debounce = setTimeout(() => commitQuery(searchInput.value), 90);
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      if (searchInput.value) {
        searchInput.value = "";
        if (clearBtn) clearBtn.hidden = true;
        clearTimeout(debounce);
        commitQuery("");
      } else {
        searchInput.blur();
      }
    });
  }

  if (clearBtn) {
    clearBtn.hidden = state.query.length === 0;
    clearBtn.addEventListener("click", () => {
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      clearBtn.hidden = true;
      clearTimeout(debounce);
      commitQuery("");
    });
  }

  // "/" jumps to the search box from anywhere on the page (outside form fields).
  document.addEventListener("keydown", (e) => {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || !searchInput) return;
    const t = e.target;
    const tag = t && t.tagName ? t.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select" || (t && t.isContentEditable)) return;
    e.preventDefault();
    searchInput.focus();
    searchInput.select();
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      if (filter === state.language) return;
      state.language = filter;
      interacted = true;
      apply();
      syncUrl();
    });
    // Buttons already activate on Enter/Space natively; keep Space from scrolling.
    btn.addEventListener("keydown", (e) => {
      if (e.key === " ") e.preventDefault();
    });
  });

  if (sortSelect) {
    sortSelect.value = state.sort;
    sortSelect.addEventListener("change", () => {
      state.sort = SORT_MODES.has(sortSelect.value) ? sortSelect.value : "featured";
      interacted = true;
      apply();
      syncUrl();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state.query = "";
      state.language = "all";
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      if (clearBtn) clearBtn.hidden = true;
      interacted = true;
      apply();
      syncUrl();
    });
  }

  // github-live.js refreshes stars/dates and dispatches this so sorting and
  // result counts always use the freshest values.
  document.addEventListener("github:updated", () => apply());

  apply();
}
