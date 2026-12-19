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
    .map((project, index) => `
    <article class="project-card" data-language="${project.language}" data-repo="${project.title}" data-reveal style="transition-delay: ${index * 100}ms">
      <div class="project-card-header">
        <span class="project-card-lang ${project.language}">${project.language.toUpperCase()}</span>
        <div class="project-card-stars" role="img" aria-label="${project.stars} GitHub star${project.stars === 1 ? "" : "s"}">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
          <span data-stars="${project.stars}">${project.stars}</span>
        </div>
      </div>
      <div class="project-card-content">
        <h3 class="project-card-title">${project.title}</h3>
        <p class="project-card-desc">${project.description}</p>
        <div class="project-card-topics">
          ${project.topics.map(t => `<span class="project-topic">${t}</span>`).join("")}
        </div>
      </div>
    </article>
  `)
    .join("");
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

