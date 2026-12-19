// Work filter - category filtering with smooth animations

export function initWorkFilter() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const workCards = document.querySelectorAll(".work-card");

  if (filterButtons.length === 0 || workCards.length === 0) return;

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
    workCards.forEach((card, index) => {
      const matches = filter === "all" || card.dataset.category === filter;

      if (!matches) {
        card.style.transition = "opacity 0.3s ease, transform 0.3s ease";
        card.style.opacity = "0";
        card.style.transform = "scale(0.95)";
        card.style.pointerEvents = "none";
      }
    });

    // Wait for fade out, then rearrange and fade in
    setTimeout(() => {
      workCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;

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

