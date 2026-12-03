(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Scroll-aware frosted header elevation
  const navbar = document.getElementById("navbar");
  if (navbar) {
    let ticking = false;
    const syncNavbarState = () => {
      navbar.classList.toggle("is-scrolled", window.scrollY > 12);
      ticking = false;
    };
    syncNavbarState();
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(syncNavbarState);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  // 1b. Clicking anywhere inside a contained poster panel zooms its image
  document.querySelectorAll(".teaching-poster-contain").forEach((panel) => {
    panel.addEventListener("click", (event) => {
      const img = panel.querySelector("img[data-zoomable]");
      if (img && event.target !== img) {
        img.click();
      }
    });
  });

  // 2. Progressive scroll-reveal choreography (only for below-the-fold items)
  if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
    return;
  }

  const targets = Array.from(document.querySelectorAll(".reveal-item, .publications ol.bibliography > li, .cv > .card"));
  if (targets.length === 0) {
    return;
  }

  const foldY = window.innerHeight * 0.96;
  const pending = [];

  targets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top > foldY) {
      el.classList.add("reveal-pending");
      pending.push(el);
    }
  });

  if (pending.length === 0) {
    return;
  }

  let batchIndex = 0;
  let resetTimer = null;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        const el = entry.target;
        const delay = Math.min(batchIndex * 45, 225);
        batchIndex += 1;
        el.style.transitionDelay = `${delay}ms`;
        el.classList.add("reveal-visible");
        el.classList.remove("reveal-pending");
        observer.unobserve(el);

        window.setTimeout(() => {
          el.style.transitionDelay = "";
        }, delay + 450);
      });

      if (resetTimer) {
        window.clearTimeout(resetTimer);
      }
      resetTimer = window.setTimeout(() => {
        batchIndex = 0;
      }, 120);
    },
    { rootMargin: "0px 0px -36px 0px", threshold: 0.04 }
  );

  pending.forEach((el) => observer.observe(el));
})();
