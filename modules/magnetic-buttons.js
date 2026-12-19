// Magnetic buttons - cursor attraction effect

export function initMagneticButtons() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(pointer: fine)").matches) return;

  const magneticButtons = document.querySelectorAll("[data-magnetic]");

  magneticButtons.forEach((btn) => {
    let bounds = null;
    let rafId = null;

    function updateBounds() {
      bounds = btn.getBoundingClientRect();
    }

    function handleMouseMove(e) {
      if (!bounds) return;

      const centerX = bounds.left + bounds.width / 2;
      const centerY = bounds.top + bounds.height / 2;

      const deltaX = (e.clientX - centerX) * 0.3;
      const deltaY = (e.clientY - centerY) * 0.3;

      btn.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
    }

    function handleMouseEnter() {
      updateBounds();
      window.addEventListener("mousemove", handleMouseMove, { passive: true });
    }

    function handleMouseLeave() {
      window.removeEventListener("mousemove", handleMouseMove);
      btn.style.transform = "";
      btn.style.transition = "transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)";
      setTimeout(() => {
        btn.style.transition = "";
      }, 400);
    }

    function handleResize() {
      updateBounds();
    }

    btn.addEventListener("mouseenter", handleMouseEnter);
    btn.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("resize", handleResize, { passive: true });

    // Cleanup on navigation
    btn._magneticCleanup = () => {
      btn.removeEventListener("mouseenter", handleMouseEnter);
      btn.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  });
}

