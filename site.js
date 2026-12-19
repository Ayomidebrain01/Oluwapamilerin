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
  const desktopBreakpoint = 850;
  const sectionIds = ['top', 'about', 'offer', 'work', 'talk'];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  let activeSectionId = 'top';
  let scrollTicking = false;
  let resizeTimer;

  function closeMenu({ restoreFocus = false } = {}) {
    if (!menu || !menuToggle) return;
    menu.classList.remove('is-open');
    document.body.classList.remove('menu-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    if (restoreFocus) menuToggle.focus();
  }

  function openMenu() {
    if (!menu || !menuToggle) return;
    menu.classList.add('is-open');
    document.body.classList.add('menu-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close menu');
  }

  menuToggle?.addEventListener('click', () => {
    menuToggle.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu();
  });
  menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => closeMenu()));

  function isToggleTarget(target) {
    return Boolean(menuToggle && (menuToggle === target || menuToggle.contains(target)));
  }
  document.addEventListener('pointerdown', (event) => {
    if (menu?.classList.contains('is-open') && !menu.contains(event.target) && !isToggleTarget(event.target)) closeMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu?.classList.contains('is-open')) closeMenu({ restoreFocus: true });
  });

  function moveThumb(link) {
    if (!navLinks || !navThumb || window.innerWidth <= desktopBreakpoint || !link) return;
    const navRect = navLinks.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    navThumb.style.width = `${linkRect.width}px`;
    navThumb.style.transform = `translate3d(${linkRect.left - navRect.left}px,0,0)`;
  }

  function activeDesktopLink() {
    return navLinks?.querySelector(`a[href="#${activeSectionId}"]`) || navLinks?.querySelector('a[href="#top"]');
  }

  function setActiveSection(id) {
    if (!sectionIds.includes(id)) return;
    activeSectionId = id;
    const activeLink = navLinks?.querySelector(`a[href="#${id}"]`);
    navLinks?.querySelectorAll('a').forEach((link) => {
      const active = link === activeLink;
      link.classList.toggle('is-on', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (activeLink) moveThumb(activeLink);
  }

  navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('pointerenter', () => moveThumb(link));
    link.addEventListener('focus', () => moveThumb(link));
    link.addEventListener('click', () => {
      const id = link.getAttribute('href')?.slice(1);
      if (id) setActiveSection(id);
    });
  });
  navLinks?.addEventListener('pointerleave', () => moveThumb(activeDesktopLink()));
  navLinks?.addEventListener('focusout', (event) => {
    if (!navLinks.contains(event.relatedTarget)) moveThumb(activeDesktopLink());
  });

  function updateActiveSection() {
    if (window.innerWidth <= desktopBreakpoint || !sections.length) return;
    const scrollTop = window.scrollY || root.scrollTop;
    const maxScroll = root.scrollHeight - window.innerHeight;
    // The contact section is close to the document end, so normal section
    // thresholds may never reach it on tall screens. Explicitly handle bottom.
    if (maxScroll - scrollTop <= 8) {
      setActiveSection('talk');
      return;
    }
    const marker = Math.max(130, (nav?.getBoundingClientRect().height || 72) + 54);
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= marker) current = section;
      else break;
    }
    setActiveSection(current.id);
  }

  // Reveal-on-scroll animation. Elements are revealed immediately if the
  // browser does not support IntersectionObserver.
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('on');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });
    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
  } else {
    document.querySelectorAll('.reveal').forEach((element) => element.classList.add('on'));
  }

  function updateScrollUI() {
    const scrollTop = window.scrollY || root.scrollTop;
    const maxScroll = root.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? scrollTop / maxScroll : 0;
    nav?.classList.toggle('is-stuck', scrollTop > 24);
    nav?.classList.toggle('has-progress', scrollTop > 100);
    if (progress) progress.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
    toTop?.classList.toggle('is-on', scrollTop > 650);
    updateActiveSection();
    scrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      requestAnimationFrame(updateScrollUI);
      scrollTicking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > desktopBreakpoint) closeMenu();
      updateScrollUI();
      moveThumb(activeDesktopLink());
    }, 80);
  });
  window.addEventListener('hashchange', () => requestAnimationFrame(updateScrollUI));
  window.addEventListener('load', () => {
    updateScrollUI();
    moveThumb(activeDesktopLink());
  });

  updateScrollUI();
  requestAnimationFrame(() => {
    updateScrollUI();
    moveThumb(activeDesktopLink());
  });
})();
