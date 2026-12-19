// Navigation - header scroll state, mobile menu, active link highlighting

export function initNavigation() {
  const header = document.querySelector(".header");
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link, .nav-menu-link");
  const sections = document.querySelectorAll("section[id]");

  let lastScrollY = 0;
  let ticking = false;

  // Header scroll state
  function updateHeader() {
    const scrollY = window.scrollY;

    if (scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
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

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
      }
    });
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

