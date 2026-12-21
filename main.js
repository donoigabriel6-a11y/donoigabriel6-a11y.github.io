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

// Render projects into projects grid
function renderProjects(projects) {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;

  grid.innerHTML = projects
    .map((project, index) => {
      const repoUrl = `https://github.com/donoigabriel6-a11y/${encodeURIComponent(project.title)}`;
      return `
    <article class="project-card" data-language="${project.language}" data-repo="${project.title}" data-reveal style="transition-delay: ${index * 100}ms">
      <div class="project-card-header">
        <span class="project-card-lang ${project.language}">${project.language.toUpperCase()}</span>
        <div class="project-card-stars" role="img" aria-label="${project.stars} GitHub star${project.stars === 1 ? "" : "s"}">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
          <span data-stars="${project.stars}">${project.stars}</span>
        </div>
      </div>
      <div class="project-card-content">
        <h3 class="project-card-title">
          <a class="project-card-link" href="${repoUrl}" target="_blank" rel="noopener"
             aria-label="${project.title} on GitHub (opens in a new tab)">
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
          <span class="project-card-updated" data-updated>${formatShortDate(project.pushed)}</span>
          <span class="project-card-cta" aria-hidden="true">View on GitHub</span>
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

