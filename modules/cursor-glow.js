// Cursor glow effect - follows mouse with smooth easing

export function initCursorGlow() {
  const glow = document.querySelector(".cursor-glow");
  if (!glow) return;

  let mouseX = 0;
  let mouseY = 0;
  let glowX = 0;
  let glowY = 0;
  let isActive = false;
  let animationId = null;

  const ease = 0.15;

  function animate() {
    glowX += (mouseX - glowX) * ease;
    glowY += (mouseY - glowY) * ease;

    glow.style.transform = `translate(${glowX - 200}px, ${glowY - 200}px)`;

    animationId = requestAnimationFrame(animate);
  }

  function handleMouseMove(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!isActive) {
      isActive = true;
      glow.classList.add("active");
      animate();
    }
  }

  function handleMouseLeave() {
    isActive = false;
    glow.classList.remove("active");
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  }

  // Only enable on non-touch devices
  if (window.matchMedia("(pointer: fine)").matches) {
    document.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
  }

  // Cleanup on page unload
  window.addEventListener("beforeunload", () => {
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseleave", handleMouseLeave);
    if (animationId) cancelAnimationFrame(animationId);
  });
}

