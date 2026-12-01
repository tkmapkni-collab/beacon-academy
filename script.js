'use strict';
// Beacon Academy: existing content and navigation, with lightweight visual enhancements.
(() => {
  function init() {
    const header = document.querySelector('.site-header');
    const toggle = document.getElementById('menu-toggle');
    const nav = document.getElementById('primary-navigation');
    const year = document.getElementById('current-year');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (year) year.textContent = new Date().getFullYear();
    // Keep the original HTML destinations intact, including the Google Form.
    const closeMenu = (restoreFocus = false) => {
      if (!toggle || !nav) return;
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
      if (restoreFocus) toggle.focus();
    };
    if (header && toggle && nav) {
      header.classList.add('js-ready');
      toggle.addEventListener('click', () => {
        if (toggle.getAttribute('aria-expanded') === 'true') return closeMenu();
        nav.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', 'Close navigation');
      });
      nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => closeMenu()));
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') closeMenu(true);
      });
      document.addEventListener('pointerdown', e => {
        if (!header.contains(e.target)) closeMenu();
      });
      window.matchMedia('(min-width: 761px)').addEventListener('change', () => closeMenu());
    }
    const links = [...document.querySelectorAll('.nav-link[href^="#"]')];
    const sections = links.map(link => ({link, section: document.getElementById(link.hash.slice(1))})).filter(item => item.section);
    let queued = false;
    function updateScroll() {
      queued = false;
      if (header) header.classList.toggle('scrolled', window.scrollY > 35);
      const marker = (header?.offsetHeight || 70) + 110;
      let active = sections[0];
      for (const item of sections) if (item.section.getBoundingClientRect().top <= marker) active = item;
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) active = sections[sections.length - 1];
      links.forEach(link => {
        const selected = link === active?.link;
        link.classList.toggle('active', selected);
        if (selected) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll', () => {
      if (!queued) { queued = true; requestAnimationFrame(updateScroll); }
    }, {passive: true});
    window.addEventListener('resize', updateScroll, {passive: true});
    updateScroll();
    if ('IntersectionObserver' in window && !reduced.matches) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('reveal');
          observer.unobserve(entry.target);
        });
      }, {threshold: 0.12});
      document.querySelectorAll('.hero-content,.hero-art,.intro-grid,.section-heading,.feature,.lesson,.register-inner').forEach(el => observer.observe(el));
    }
    const art = document.querySelector('.hero-art');
    if (art && window.matchMedia('(pointer: fine)').matches) {
      art.addEventListener('pointermove', e => {
        if (reduced.matches) return;
        const rect = art.getBoundingClientRect();
        art.style.setProperty('--ry', `${((e.clientX - rect.left) / rect.width - .5) * 12}deg`);
        art.style.setProperty('--rx', `${-((e.clientY - rect.top) / rect.height - .5) * 12}deg`);
      }, {passive:true});
      art.addEventListener('pointerleave', () => {
        art.style.removeProperty('--rx'); art.style.removeProperty('--ry');
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
// Fix Back to Top button
document.querySelectorAll('a[href="#top"]').forEach(link => {
  link.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopImmediatePropagation();

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth"
    });
  }, true);
});
