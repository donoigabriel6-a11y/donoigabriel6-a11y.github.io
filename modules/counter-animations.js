// Counter animations - animated number counting

export function initCounterAnimations() {
  const counters = document.querySelectorAll('[data-count]');

  if (counters.length === 0) return;

  // Respect reduced motion: show final values without animating.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    counters.forEach((counter) => {
      const target = parseInt(counter.dataset.count, 10) || 0;
      counter.textContent = target.toLocaleString() + (counter.dataset.suffix || '');
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -20% 0px', threshold: 0.5 }
  );

  counters.forEach((counter) => observer.observe(counter));

  // Also immediately animate counters already in viewport
  counters.forEach((counter) => {
    const rect = counter.getBoundingClientRect();
    const isInViewport = rect.top < window.innerHeight && rect.bottom > 0;
    if (isInViewport) {
      animateCounter(counter);
      observer.unobserve(counter);
    }
  });

  // Fallback: animate all after 500ms if IntersectionObserver fails
  setTimeout(() => {
    const stillStatic = document.querySelectorAll('[data-count]');
    stillStatic.forEach((counter) => {
      if (counter.textContent === '0' || counter.textContent === counter.dataset.count) {
        animateCounter(counter);
      }
    });
  }, 500);

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 2000;
    const startTime = performance.now();
    const suffix = el.dataset.suffix || '';
    el.dataset.animating = 'true';

    function updateCounter(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function (easeOutExpo)
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

      if (progress < 1) {
        const current = Math.floor(eased * target);
        el.textContent = current.toLocaleString() + suffix;
        requestAnimationFrame(updateCounter);
      } else {
        // Re-read data-count: live data (e.g. repo total) may have changed mid-animation.
        const finalTarget = parseInt(el.dataset.count, 10);
        el.textContent = (Number.isFinite(finalTarget) ? finalTarget : target).toLocaleString() + suffix;
        delete el.dataset.animating;
      }
    }

    requestAnimationFrame(updateCounter);
  }
}
