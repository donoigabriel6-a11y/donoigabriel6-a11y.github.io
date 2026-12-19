// Reveal animations - IntersectionObserver based scroll animations

export function initRevealAnimations() {
  // Respect reduced motion preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      el.classList.add('revealed');
    });
    return;
  }

  // No IntersectionObserver -> show everything immediately
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      el.classList.add('revealed');
    });
    return;
  }

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.1,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observe all elements with data-reveal
  const elements = document.querySelectorAll('[data-reveal]');
  console.log('Reveal: Found', elements.length, 'elements to observe');
  
  elements.forEach((el) => {
    observer.observe(el);
  });

  // Also immediately reveal elements already in viewport (for hero section)
  elements.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const isInViewport = rect.top < window.innerHeight && rect.bottom > 0;
    if (isInViewport) {
      el.classList.add('revealed');
      observer.unobserve(el);
    }
  });

  // Stagger children within a container
  function initStaggerContainers() {
    const containers = document.querySelectorAll('[data-stagger]');

    containers.forEach((container) => {
      const children = container.querySelectorAll('[data-reveal]');
      const staggerDelay = parseInt(container.dataset.stagger) || 100;

      const containerObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              children.forEach((child, index) => {
                child.style.transitionDelay = index * staggerDelay + 'ms';
                child.classList.add('revealed');
              });
              containerObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
      );

      containerObserver.observe(container);
    });
  }

  initStaggerContainers();

  // Parallax effect for hero elements
  function initParallax() {
    const parallaxElements = document.querySelectorAll('[data-parallax]');

    if (parallaxElements.length === 0) return;

    let ticking = false;

    function updateParallax() {
      const scrollY = window.scrollY;

      parallaxElements.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0.3;
        const offset = scrollY * speed;
        el.style.transform = 'translate3d(0, ' + offset + 'px, 0)';
      });

      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
  }

  initParallax();
}
