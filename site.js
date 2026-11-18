(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');

  const nav = document.getElementById('nav');
  const navLinks = document.getElementById('navLinks');
  const navThumb = document.getElementById('navThumb');
  const menu = document.getElementById('menu');
  const menuToggle = document.getElementById('navToggle');
  const progress = document.getElementById('navProgress');
  const toTop = document.getElementById('toTop');

  const closeMenu = () => {
    document.body.classList.remove('menu-open');
    menu?.classList.remove('is-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open menu');
  };

  const openMenu = () => {
    document.body.classList.add('menu-open');
    menu?.classList.add('is-open');
    menuToggle?.setAttribute('aria-expanded', 'true');
    menuToggle?.setAttribute('aria-label', 'Close menu');
  };

  menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    isOpen ? closeMenu() : openMenu();
  });

  menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 767) closeMenu();
    positionThumb();
  });

  function positionThumb(activeLink) {
    if (!navLinks || !navThumb) return;
    const target = activeLink || navLinks.querySelector('a.is-on') || navLinks.querySelector('a');
    if (!target) return;
    const parent = navLinks.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    navThumb.style.width = `${rect.width}px`;
    navThumb.style.transform = `translateX(${rect.left - parent.left}px)`;
  }

  navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('mouseenter', () => positionThumb(link));
    link.addEventListener('focus', () => positionThumb(link));
  });
  navLinks?.addEventListener('mouseleave', () => positionThumb());

  const navTargets = ['top', 'about', 'offer', 'work', 'talk']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible || !navLinks) return;
      const active = navLinks.querySelector(`a[href="#${visible.target.id}"]`);
      navLinks.querySelectorAll('a').forEach((link) => link.classList.toggle('is-on', link === active));
      if (active) positionThumb(active);
    }, { rootMargin: '-22% 0px -62% 0px', threshold: [0, .15, .35, .6] });
    navTargets.forEach((section) => sectionObserver.observe(section));

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('on');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .08, rootMargin: '0px 0px -35px 0px' });
    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
  } else {
    document.querySelectorAll('.reveal').forEach((element) => element.classList.add('on'));
  }

  let ticking = false;
  function updateScrollUI() {
    const scrollTop = window.scrollY || root.scrollTop;
    const maxScroll = root.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? scrollTop / maxScroll : 0;

    nav?.classList.toggle('is-stuck', scrollTop > 24);
    nav?.classList.toggle('has-progress', scrollTop > 100);
    if (progress) progress.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
    toTop?.classList.toggle('is-on', scrollTop > 650);
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollUI);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', updateScrollUI);
  updateScrollUI();
  requestAnimationFrame(() => positionThumb());

  // FormSubmit redirects back with ?sent=1 after a successful submission.
  const params = new URLSearchParams(window.location.search);
  const thanks = document.getElementById('thanks');
  if (params.get('sent') === '1' && thanks) {
    thanks.hidden = false;
    thanks.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
})();
