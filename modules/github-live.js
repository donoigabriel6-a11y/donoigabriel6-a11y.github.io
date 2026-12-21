// GitHub live sync — keeps star counts up to date with GitHub.
//
// A static site can't receive GitHub webhooks, so this polls GitHub's public
// REST API with conditional requests (ETag / cache: "no-cache"): unchanged
// polls come back as 304 and don't count against the 60/hour unauthenticated
// rate limit. Whenever a repo changes (someone stars or unstars it) the ETag
// changes, the fresh JSON comes back as 200 and the UI updates in place:
// project-card star counts animate, and the contact terminal's star rows
// refresh too. Polling pauses while the tab is hidden and catches up as soon
// as it's visible/focused or the network returns.

const OWNER = "donoigabriel6-a11y";
const REPOS_URL = `https://api.github.com/users/${OWNER}/repos?per_page=100&sort=pushed`;
const POLL_MS = 30_000; // max time between checks while the tab is visible
const MIN_GAP_MS = 3_000; // don't refetch sooner than this after a check
const MAX_PAGES = 5;

export function initGithubLive() {
  if (typeof window.fetch !== "function") return;

  let timer = 0;
  let inFlight = false;
  let lastAttempt = 0;
  let backoffUntil = 0;
  let destroyed = false;

  const now = () => Date.now();
  const isHidden = () => document.visibilityState === "hidden";

  function formatDay(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  }

  // "Updated 3 days ago" style relative dates for the project cards.
  function formatRelative(iso) {
    const t = new Date(iso).getTime();
    if (Number.isNaN(t)) return "";
    const diff = Math.max(0, Date.now() - t);
    const units = [
      [31536000000, "year"],
      [2592000000, "month"],
      [604800000, "week"],
      [86400000, "day"],
      [3600000, "hour"],
      [60000, "minute"],
    ];
    for (const [ms, unit] of units) {
      const n = Math.floor(diff / ms);
      if (n >= 1) return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(-n, unit);
    }
    return "just now";
  }

  // Update the little "Live · synced …" status next to the project count.
  function setSyncStatus(state, text) {
    const wrap = document.querySelector(".projects-live");
    const label = document.querySelector("[data-live-sync]");
    if (label && text) label.textContent = text;
    if (!wrap) return;
    wrap.classList.toggle("is-live", state === "live");
    wrap.classList.toggle("is-error", state === "error");
    wrap.classList.toggle("is-loading", state === "loading");
    wrap.title =
      state === "live"
        ? "Star counts, forks, licenses and links refresh automatically from the GitHub API"
        : state === "error"
          ? "GitHub API unreachable — showing the last known values"
          : "Connecting to GitHub…";
  }

  function formatClock(date) {
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  // Announce live star changes to screen readers (status region in index.html).
  function announce(message) {
    const el = document.querySelector("[data-live-status]");
    if (!el) return;
    el.textContent = "";
    setTimeout(() => {
      el.textContent = message;
    }, 80);
  }

  function updateStarsLabel(wrap, count, fullName) {
    if (!wrap) return;
    wrap.title = `Live star count from GitHub (${fullName})`;
    wrap.setAttribute("aria-label", `${count} GitHub star${count === 1 ? "" : "s"}`);
  }

  function animateNumber(el, from, to) {
    if (el._starRaf) cancelAnimationFrame(el._starRaf);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || from === to) {
      el.textContent = String(to);
      return;
    }
    const start = performance.now();
    const duration = 650;
    const step = (t) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(from + (to - from) * eased));
      if (p < 1) {
        el._starRaf = requestAnimationFrame(step);
      } else {
        el.textContent = String(to);
        el._starRaf = 0;
      }
    };
    el._starRaf = requestAnimationFrame(step);
  }

  function bump(wrap, down) {
    if (!wrap) return;
    wrap.classList.remove("is-updated", "is-down");
    // Restart the CSS animation even if a previous one is still running.
    void wrap.offsetWidth;
    wrap.classList.add(down ? "is-down" : "is-updated");
    const clear = () => wrap.classList.remove("is-updated", "is-down");
    wrap.addEventListener("animationend", clear, { once: true });
    // Fallback in case the animation is disabled.
    setTimeout(clear, 1800);
  }

  function applyStars(countEl, wrap, count, fullName) {
    const next = Math.max(0, Number(count) || 0);
    const prev = Number(countEl.dataset.stars);
    if (countEl.dataset.stars !== undefined && prev === next) {
      updateStarsLabel(wrap, next, fullName);
      return;
    }
    countEl.dataset.stars = String(next);
    updateStarsLabel(wrap, next, fullName);
    if (Number.isNaN(prev)) {
      countEl.textContent = String(next);
    } else {
      animateNumber(countEl, prev, next);
      bump(wrap, next < prev);
      const shortName = fullName.split("/").pop();
      announce(`${shortName} now has ${next} GitHub star${next === 1 ? "" : "s"}.`);
    }
  }

  function applyRepos(repos) {
    const byName = new Map();
    repos.forEach((repo) => {
      if (repo && typeof repo.name === "string") {
        byName.set(repo.name.toLowerCase(), repo);
      }
    });

    // Project cards: keep stars, forks, licenses, demo links and "updated"
    // dates live, and refresh the data-* values used for sorting.
    document.querySelectorAll(".project-card[data-repo]").forEach((card) => {
      const repo = byName.get(card.dataset.repo.toLowerCase());
      if (!repo) return;
      const stars = Math.max(0, Number(repo.stargazers_count) || 0);
      const forks = Math.max(0, Number(repo.forks_count) || 0);
      const fullName = repo.full_name || `${OWNER}/${repo.name}`;

      const countEl = card.querySelector("[data-stars]");
      if (countEl) {
        applyStars(countEl, card.querySelector(".project-card-stars"), stars, fullName);
      }
      card.dataset.starCount = String(stars);

      const forksEl = card.querySelector("[data-forks]");
      if (forksEl) {
        forksEl.textContent = String(forks);
        const forkWrap = card.querySelector(".project-card-forks");
        if (forkWrap) {
          forkWrap.setAttribute("aria-label", `${forks} fork${forks === 1 ? "" : "s"}`);
          forkWrap.title = `Live fork count from GitHub (${fullName})`;
        }
      }
      card.dataset.forkCount = String(forks);

      if (repo.pushed_at) card.dataset.pushed = repo.pushed_at;
      const updatedEl = card.querySelector("[data-updated]");
      if (updatedEl) {
        const rel = formatRelative(repo.pushed_at);
        if (rel) {
          updatedEl.textContent = `Updated ${rel}`;
          updatedEl.title = `Last pushed ${new Date(repo.pushed_at).toLocaleString()}`;
        }
      }

      const licEl = card.querySelector("[data-license]");
      if (licEl) {
        const spdx =
          repo.license && repo.license.spdx_id && repo.license.spdx_id !== "NOASSERTION"
            ? repo.license.spdx_id
            : "";
        licEl.textContent = spdx;
        licEl.hidden = !spdx;
        card.dataset.licenseId = spdx;
      }

      // Demo link: keep an existing one up to date, create it if GitHub
      // reports a homepage for a card that didn't have one, remove it if not.
      const linksEl = card.querySelector(".project-card-links");
      let demoEl = card.querySelector("[data-demo]");
      const home = typeof repo.homepage === "string" ? repo.homepage.trim() : "";
      const validHome = /^https?:\/\//i.test(home) ? home : "";
      if (validHome) {
        if (!demoEl && linksEl) {
          demoEl = document.createElement("a");
          demoEl.className = "project-card-demo";
          demoEl.dataset.demo = "";
          demoEl.target = "_blank";
          demoEl.rel = "noopener";
          demoEl.textContent = "Live demo";
          linksEl.insertBefore(demoEl, linksEl.firstChild);
        }
        if (demoEl) {
          demoEl.href = validHome;
          demoEl.setAttribute("aria-label", `${repo.name} live demo (opens in a new tab)`);
        }
      } else if (demoEl) {
        demoEl.remove();
      }
      card.dataset.homepage = validHome;
    });

    // Public repo total shown in the hero stat, projects button and footer.
    const total = repos.length;
    if (total > 0) {
      document.querySelectorAll("[data-repo-total]").forEach((el) => {
        el.dataset.count = String(total);
        if (el.dataset.animating !== "true") el.textContent = total.toLocaleString();
      });
      document.querySelectorAll("[data-repo-total-text]").forEach((el) => {
        el.textContent = total.toLocaleString();
      });
    }

    // Let the projects explorer re-sort / re-count with the fresh values.
    document.dispatchEvent(new CustomEvent("github:updated"));

    // Contact terminal: the repo rows show stars + last push too.
    document.querySelectorAll("[data-terminal-repo]").forEach((el) => {
      const repo = byName.get(el.dataset.terminalRepo.toLowerCase());
      if (!repo) return;
      const n = Math.max(0, Number(repo.stargazers_count) || 0);
      const lang = repo.language || "—";
      const pushed = formatDay(repo.pushed_at);
      const text = `${repo.name} ${lang} ${n} star${n === 1 ? "" : "s"}  Updated ${pushed}`;
      const prev = Number(el.dataset.stars);
      el.textContent = text;
      if (el.dataset.stars !== undefined && prev !== n) {
        el.classList.remove("is-updated");
        void el.offsetWidth;
        el.classList.add("is-updated");
        setTimeout(() => el.classList.remove("is-updated"), 1800);
      }
      el.dataset.stars = String(n);
    });
  }

  async function getRepos() {
    const repos = [];
    let url = REPOS_URL;
    let pages = 0;

    while (url && pages < MAX_PAGES) {
      const res = await fetch(url, {
        headers: { Accept: "application/vnd.github+json" },
        // Always revalidate with the ETag: unchanged data costs no rate limit.
        cache: "no-cache",
      });

      if (res.status === 403 || res.status === 429) {
        const retryAfter = Number(res.headers.get("retry-after"));
        const reset = Number(res.headers.get("x-ratelimit-reset"));
        const remaining = res.headers.get("x-ratelimit-remaining");
        if (retryAfter > 0) backoffUntil = now() + retryAfter * 1000 + 1000;
        else if (remaining === "0" && reset > 0) backoffUntil = reset * 1000 + 2000;
        throw new Error(`GitHub rate limited (${res.status})`);
      }
      if (!res.ok) throw new Error(`GitHub API ${res.status}`);

      const page = await res.json();
      if (Array.isArray(page)) repos.push(...page);

      const link = res.headers.get("link") || "";
      const next = /<([^>]+)>;\s*rel="next"/.exec(link);
      url = next ? next[1] : "";
      pages++;
    }
    return repos;
  }

  function schedule(ms) {
    clearTimeout(timer);
    timer = 0;
    if (destroyed || isHidden()) return;
    timer = setTimeout(refresh, Math.max(250, ms));
  }

  let hasSynced = false;

  async function refresh() {
    if (destroyed || inFlight || isHidden()) return;
    const t = now();

    if (t < backoffUntil) {
      schedule(backoffUntil - t);
      return;
    }
    if (t - lastAttempt < MIN_GAP_MS) {
      schedule(MIN_GAP_MS - (t - lastAttempt) + 50);
      return;
    }

    inFlight = true;
    lastAttempt = t;
    let next = POLL_MS;
    if (!hasSynced) setSyncStatus("loading", "Connecting to GitHub…");

    try {
      const repos = await getRepos();
      if (!destroyed && repos.length > 0) {
        applyRepos(repos);
        hasSynced = true;
        setSyncStatus("live", `Live \u00b7 synced ${formatClock(new Date())}`);
      }
    } catch (err) {
      // Keep last-known numbers; retry after backoff or a longer interval.
      next = backoffUntil > now() ? backoffUntil - now() : POLL_MS * 2;
      if (!destroyed) {
        setSyncStatus(
          "error",
          hasSynced ? "Offline \u00b7 showing last sync" : "Offline \u00b7 showing cached data"
        );
      }
    } finally {
      inFlight = false;
    }

    if (!destroyed && !isHidden()) schedule(next);
  }

  document.addEventListener("visibilitychange", () => {
    if (isHidden()) {
      clearTimeout(timer);
      timer = 0;
    } else {
      refresh();
    }
  });

  window.addEventListener("focus", () => {
    if (!isHidden()) refresh();
  });

  window.addEventListener("online", () => {
    if (!isHidden()) refresh();
  });

  window.addEventListener("pagehide", () => {
    destroyed = true;
    clearTimeout(timer);
  });

  // First check right away so stale fallback values are corrected on load.
  refresh();
}
