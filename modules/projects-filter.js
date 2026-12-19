// Projects filter - language filtering with smooth animations

export function initProjectsFilter() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  if (filterButtons.length === 0 || projectCards.length === 0) return;

  let currentFilter = "all";
  let isAnimating = false;

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (isAnimating) return;

      const filter = btn.dataset.filter;
      if (filter === currentFilter) return;

      // Update active button
      filterButtons.forEach((b) => {
        b.classList.toggle("active", b.dataset.filter === filter);
        b.setAttribute("aria-selected", b.dataset.filter === filter);
      });

      currentFilter = filter;
      filterCards(filter);
    });
  });

  function filterCards(filter) {
    isAnimating = true;

    // First, fade out non-matching cards
    projectCards.forEach((card, index) => {
      // Reveal stagger delays (set inline by renderProjects) would delay
      // filtering; filtering uses its own short timing.
      card.style.transitionDelay = "0ms";
      const matches = filter === "all" || card.dataset.language === filter;

      if (!matches) {
        card.style.transition = "opacity 0.3s ease, transform 0.3s ease";
        card.style.opacity = "0";
        card.style.transform = "scale(0.95)";
        card.style.pointerEvents = "none";
      }
    });

    // Wait for fade out, then rearrange and fade in
    setTimeout(() => {
      projectCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.language === filter;

        if (matches) {
          card.style.display = "";
          // Force reflow
          card.offsetHeight;
          card.style.transition = "opacity 0.4s ease, transform 0.4s ease";
          card.style.opacity = "1";
          card.style.transform = "scale(1)";
          card.style.pointerEvents = "";
        } else {
          card.style.display = "none";
        }
      });

      isAnimating = false;
    }, 300);
  }

  // Keyboard support for filter buttons
  filterButtons.forEach((btn) => {
    btn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        btn.click();
      }
    });
  });
}

