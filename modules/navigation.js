// Navigation - header scroll state, mobile menu, active link highlighting

export function initNavigation() {
  const header = document.querySelector(".header");
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link, .nav-menu-link");
  const sections = document.querySelectorAll("section[id]");
  const progressBar = document.querySelector(".scroll-progress");

  let lastScrollY = 0;
  let ticking = false;

  // Header scroll state + reading progress bar
  function updateHeader() {
    const scrollY = window.scrollY;

    if (scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }

    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      progressBar.style.transform = `scaleX(${progress})`;
    }

    lastScrollY = scrollY;
    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(updateHeader);
      ticking = true;
    }
  }

  // Mobile menu toggle
  function toggleMenu() {
    if (!navMenu || !navToggle) return;
    const isOpen = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  function closeMenu() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
    document.body.style.overflow = "";
  }

  // Active link highlighting based on scroll position
  function updateActiveLink() {
    const scrollPos = window.scrollY + 120;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute("id");

      // The showcase sub-project sits between the hero and #projects and has
      // no nav link of its own — don't clear the active link while it's in view.
      if (id === "sleigh") return;

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach((link) => {
          const isActive = link.getAttribute("href") === `#${id}`;
          link.classList.toggle("active", isActive);
          if (isActive) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      }
    });

    // At the very top (hero) no section link is current.
    if (window.scrollY + 120 < (sections[0]?.offsetTop ?? Infinity)) {
      navLinks.forEach((link) => {
        link.classList.remove("active");
        link.removeAttribute("aria-current");
      });
    }
  }

  // Close the mobile menu when an in-page link is chosen.
  // Scrolling itself is handled by smooth-scroll.js (header-offset aware).
  function handleAnchorClick() {
    closeMenu();
  }

  // Keyboard navigation for mobile menu
  function handleKeyDown(e) {
    if (e.key === "Escape" && navMenu && navMenu.classList.contains("open")) {
      closeMenu();
      if (navToggle) navToggle.focus();
    }
  }

  // Event listeners
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("scroll", updateActiveLink, { passive: true });
  if (navToggle) navToggle.addEventListener("click", toggleMenu);
  navLinks.forEach((link) => link.addEventListener("click", handleAnchorClick));
  document.addEventListener("keydown", handleKeyDown);

  // Close menu on resize to desktop
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > 768) closeMenu();
    }, 100);
  });

  // Initial check
  updateHeader();
  updateActiveLink();
}

