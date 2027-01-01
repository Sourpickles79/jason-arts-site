// Solidifies the fixed header background once the page is scrolled,
// so nav text stays readable over any content (not just the hero image).
(function () {
  if (location.protocol === "https:" && /^(www\.)?jasonarts\.com$/.test(location.hostname)) {
    const tracker = document.createElement("script");
    tracker.src = "/assets/js/audience.js";
    tracker.defer = true;
    document.head.appendChild(tracker);
  }
  function init() {
    const header = document.querySelector(".site-header");
    if (!header) return;

    const nav = header.querySelector(".nav");
    if (nav && !nav.querySelector('a[href="/apps"]')) {
      const appsLink = document.createElement("a");
      appsLink.href = "/apps";
      appsLink.textContent = "Apps";
      const aboutLink = nav.querySelector('a[href="/about"]');
      nav.insertBefore(appsLink, aboutLink || null);
    }

    const portfolio = nav?.querySelector('a[href="/portfolio"]');
    if (portfolio && !nav.querySelector('a[href="/services"]')) {
      const services = document.createElement('a');
      services.href = '/services';
      services.textContent = 'Services';
      portfolio.after(services);
    }
    const current = location.pathname.replace(/\.html$/, '').replace(/\/$/, '');
    if (['/architectural-visualization', '/services', '/websites', '/creative-services'].includes(current)) {
      nav?.querySelector('a[href="/services"]')?.setAttribute('aria-current', current === '/services' ? 'page' : 'true');
    }
    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
