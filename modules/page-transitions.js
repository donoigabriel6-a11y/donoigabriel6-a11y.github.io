// Page transitions - smooth page transitions

export function initPageTransitions() {
  const transition = document.querySelector('.page-transition');
  if (!transition) return;

  // In-page anchor clicks are handled by smooth-scroll.js (header-offset
  // aware). Intercepting them here as well would cover the smooth scroll
  // animation with an opaque overlay and fight over the scroll position.

  // Handle browser back/forward
  window.addEventListener('popstate', () => {
    const hash = window.location.hash;
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        transition.classList.add('active');
        transition.style.transformOrigin = 'top';
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
          setTimeout(() => {
            transition.classList.remove('active');
            transition.style.transformOrigin = 'bottom';
          }, 300);
        }, 300);
      }
    }
  });
}
