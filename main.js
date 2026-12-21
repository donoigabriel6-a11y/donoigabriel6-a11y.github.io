// grfn — Developer Portfolio
// Main application entry point

import { initCursorGlow } from "./modules/cursor-glow.js";
import { initNavigation } from "./modules/navigation.js";
import { initRevealAnimations } from "./modules/reveal-animations.js";
import { initMagneticButtons } from "./modules/magnetic-buttons.js";
import { initCounterAnimations } from "./modules/counter-animations.js";
import { initProjectsFilter } from "./modules/projects-filter.js";
import { initGithubLive } from "./modules/github-live.js";
import { initContactForm } from "./modules/contact-form.js";
import { initPageTransitions } from "./modules/page-transitions.js";
import { initSmoothScroll } from "./modules/smooth-scroll.js";
import { initCodeReveal } from "./modules/code-reveal.js";
import { projectsData } from "./data/projects.js";
import { skillsData } from "./data/skills.js";

// Initialize all modules when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  // Render dynamic content first
  renderProjects(projectsData);
  renderSkills(skillsData);
  renderFilterCounts(projectsData);

  // Initialize core modules
  initCursorGlow();
  initNavigation();
  initRevealAnimations();
  initMagneticButtons();
  initCounterAnimations();
  initProjectsFilter();
  initGithubLive();
  initContactForm();
  initPageTransitions();
  initSmoothScroll();
  initCodeReveal();

  // Add stagger delays to hero elements
  addStaggerDelays();

  // Mark page as loaded for transitions
  document.body.classList.add("loaded");
});

// Human-friendly labels for the language slugs used in data/projects.js.
const LANG_LABELS = {
  rust: "Rust",
  cpp: "C++",
  csharp: "C#",
  python: "Python",
  c: "C",
  js: "JavaScript",
  ts: "TypeScript",
};

function escapeAttr(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Render projects into projects grid
function renderProjects(projects) {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;

  grid.innerHTML = projects
    .map((project, index) => {
      const repoUrl = `https://github.com/donoigabriel6-a11y/${encodeURIComponent(project.title)}`;
      const langLabel = LANG_LABELS[project.language] || project.language.toUpperCase();
      const stars = Number(project.stars) || 0;
      const forks = Number(project.forks) || 0;
      const license = project.license || "";
      const homepage = project.homepage || "";
      const searchText = [
        project.title,
        project.description,
        langLabel,
        project.language,
        license,
        ...(project.topics || []),
      ].join(" ").toLowerCase();

      return `
    <article class="project-card" data-language="${project.language}" data-repo="${escapeAttr(project.title)}"
      data-index="${index}" data-pushed="${escapeAttr(project.pushed || "")}"
      data-star-count="${stars}" data-fork-count="${forks}" data-license-id="${escapeAttr(license)}"
      data-homepage="${escapeAttr(homepage)}" data-search="${escapeAttr(searchText)}"
      data-reveal style="transition-delay: ${index * 100}ms">
      <div class="project-card-header">
        <span class="project-card-lang ${project.language}">${langLabel}</span>
        <div class="project-card-stats">
          <span class="project-card-forks" role="img" aria-label="${forks} fork${forks === 1 ? "" : "s"}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="5" r="2.2"/><circle cx="18" cy="5" r="2.2"/><circle cx="12" cy="19" r="2.2"/><path d="M6 7.2v2.3a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7.2M12 12.5v4.3"/></svg>
            <span data-forks>${forks}</span>
          </span>
          <div class="project-card-stars" role="img" aria-label="${stars} GitHub star${stars === 1 ? "" : "s"}">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            <span data-stars="${stars}">${stars}</span>
          </div>
        </div>
      </div>
      <div class="project-card-content">
        <h3 class="project-card-title">
          <a class="project-card-link" href="${repoUrl}" target="_blank" rel="noopener"
             aria-label="${escapeAttr(project.title)} on GitHub (opens in a new tab)">
            ${project.title}
            <svg class="project-card-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M7 17L17 7M7 7h10v10"/>
            </svg>
          </a>
        </h3>
        <p class="project-card-desc">${project.description}</p>
        <div class="project-card-topics">
          ${project.topics.map(t => `<span class="project-topic">${t}</span>`).join("")}
        </div>
        <div class="project-card-meta">
          <span class="project-card-facts">
            <span class="project-card-license" data-license ${license ? "" : "hidden"}>${license}</span>
            <span class="project-card-updated" data-updated>${formatShortDate(project.pushed)}</span>
          </span>
          <span class="project-card-links">
            ${homepage ? `<a class="project-card-demo" data-demo href="${escapeAttr(homepage)}" target="_blank" rel="noopener"
               aria-label="${escapeAttr(project.title)} live demo (opens in a new tab)">Live demo</a>` : ""}
            <a class="project-card-cta" href="${repoUrl}" target="_blank" rel="noopener"
               aria-label="View on GitHub — ${escapeAttr(project.title)} source code (opens in a new tab)">View on GitHub</a>
          </span>
        </div>
      </div>
    </article>
  `;
    })
    .join("");
}

// Fallback "Updated ..." label; github-live.js replaces it with a relative time.
function formatShortDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `Updated ${d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}`;
}

// Fill the language filter buttons with counts from the project data.
function renderFilterCounts(projects) {
  const buttons = document.querySelectorAll(".filter-btn");
  if (buttons.length === 0) return;

  const counts = { all: projects.length };
  projects.forEach((project) => {
    counts[project.language] = (counts[project.language] || 0) + 1;
  });

  buttons.forEach((btn) => {
    const n = counts[btn.dataset.filter] || 0;
    let badge = btn.querySelector(".filter-count");
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "filter-count";
      badge.setAttribute("aria-hidden", "true");
      btn.appendChild(badge);
    }
    badge.textContent = n;
  });
}

// Render skills into skills grid
function renderSkills(skills) {
  const grid = document.getElementById("skills-grid");
  if (!grid) return;

  grid.innerHTML = skills
    .map((skill, index) => `
    <div class="skill-category" data-reveal style="transition-delay: ${index * 100}ms">
      <div class="skill-category-header">
        <div class="skill-category-icon">
          ${skill.icon}
        </div>
        <h3 class="skill-category-title">${skill.category}</h3>
      </div>
      <div class="skill-tags">
        ${skill.items.map(item => `<span class="skill-tag">${item}</span>`).join("")}
      </div>
    </div>
  `)
    .join("");
}

// Add stagger delays to hero elements
function addStaggerDelays() {
  const heroElements = document.querySelectorAll(".hero-content > *");
  heroElements.forEach((el, i) => {
    el.style.transitionDelay = `${i * 150}ms`;
  });
}

// Export for potential external use
export { renderProjects, renderSkills };

