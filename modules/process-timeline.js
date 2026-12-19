// Process timeline - scroll-triggered step animations

export function initProcessTimeline() {
  const steps = document.querySelectorAll(".process-step");

  if (steps.length === 0) return;

  // Respect reduced motion
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    steps.forEach((step) => step.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    {
      rootMargin: "0px 0px -30% 0px",
      threshold: 0.3,
    }
  );

  steps.forEach((step) => observer.observe(step));

  // Add scroll progress indicator on the timeline line
  function initProgressIndicator() {
    const timeline = document.querySelector(".process-timeline");
    if (!timeline) return;

    const progressLine = document.createElement("div");
    progressLine.className = "timeline-progress";
    progressLine.style.cssText = `
      position: absolute;
      top: 0;
      bottom: 0;
      left: 50%;
      width: 2px;
      transform: translateX(-50%);
      background: linear-gradient(180deg, var(--color-primary), var(--color-secondary), var(--color-accent));
      border-radius: 2px;
      transform-origin: top;
      transform: translateX(-50%) scaleY(0);
      z-index: 1;
    `;

    timeline.style.position = "relative";
    timeline.insertBefore(progressLine, timeline.firstChild);

    let ticking = false;

    function updateProgress() {
      const rect = timeline.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      // Calculate how much of the timeline is visible
      const start = rect.top;
      const end = rect.bottom;
      const visibleStart = Math.max(0, -start);
      const visibleEnd = Math.min(rect.height, viewportHeight - start);
      const visibleHeight = Math.max(0, visibleEnd - visibleStart);
      const progress = visibleHeight / rect.height;

      progressLine.style.transform = `translateX(-50%) scaleY(${progress})`;

      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(updateProgress);
        ticking = true;
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    updateProgress();
  }

  initProgressIndicator();
}

