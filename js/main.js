/**
 * Main JavaScript for Kharismadina Hijra M Personal Website
 * Lightweight, Vanilla ES6, Accessible & Fast
 */

document.addEventListener('DOMContentLoaded', () => {
  initLanguageSwitcher();
  initMobileNav();
  initHeaderScroll();
  initSmoothScrollAndSpy();
  initScrollReveal();
  initCopyEmail();
  initLightbox();
  initUseCaseAccordion();
});

/**
 * Create an SVG icon element without raw innerHTML assignment
 */
function setNavToggleIcon(btn, isOpen) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '24');
  svg.setAttribute('height', '24');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');

  const lines = isOpen
    ? [['18', '6', '6', '18'], ['6', '6', '18', '18']]
    : [['3', '12', '21', '12'], ['3', '6', '21', '6'], ['3', '18', '21', '18']];

  lines.forEach(([x1, y1, x2, y2]) => {
    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', x1);
    line.setAttribute('y1', y1);
    line.setAttribute('x2', x2);
    line.setAttribute('y2', y2);
    svg.appendChild(line);
  });

  btn.replaceChildren(svg);
}

/**
 * Safely parse and mount trusted HTML translation fragments
 */
function setSafeHtml(target, htmlString) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');
  doc.querySelectorAll('script, iframe, object, embed').forEach(node => node.remove());
  doc.querySelectorAll('*').forEach(node => {
    [...node.attributes].forEach(attr => {
      if (attr.name.toLowerCase().startsWith('on')) {
        node.removeAttribute(attr.name);
      }
    });
  });
  const fragment = document.createDocumentFragment();
  Array.from(doc.body.childNodes).forEach(node => {
    fragment.appendChild(document.importNode(node, true));
  });
  target.replaceChildren(fragment);
}

/**
 * Mobile Navigation Toggle
 */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  if (!toggleBtn || !navMenu) return;

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navMenu.classList.toggle('open');
    toggleBtn.setAttribute('aria-expanded', isOpen);
    setNavToggleIcon(toggleBtn, isOpen);
  });

  // Close when clicking nav links
  navMenu.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      setNavToggleIcon(toggleBtn, false);
    });
  });

  // Close when clicking outside
  document.addEventListener('click', (e) => {
    if (!navMenu.contains(e.target) && !toggleBtn.contains(e.target)) {
      navMenu.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>`;
    }
  });
}

/**
 * Header shadow on scroll
 */
function initHeaderScroll() {
  const header = document.querySelector('.header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/**
 * Scroll Spy & Smooth Scrolling
 */
function initSmoothScrollAndSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

  if (sections.length === 0 || navLinks.length === 0) return;

  const updateActiveLink = () => {
    const scrollY = window.scrollY + 120;

    sections.forEach(section => {
      const sectionHeight = section.offsetHeight;
      const sectionTop = section.offsetTop;
      const sectionId = section.getAttribute('id');

      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };

  window.addEventListener('scroll', updateActiveLink, { passive: true });
}

/**
 * Subtle Scroll Reveal Animation
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.fade-in-section');
  if (!('IntersectionObserver' in window)) {
    revealElements.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => observer.observe(el));
}

/**
 * Copy Email to Clipboard with Toast Feedback
 */
function initCopyEmail() {
  const copyBtn = document.getElementById('btnCopyEmail');
  const toast = document.getElementById('toastNotice');

  if (!copyBtn) return;

  copyBtn.addEventListener('click', () => {
    const email = copyBtn.getAttribute('data-email') || 'kharismadinahijram@gmail.com';

    navigator.clipboard.writeText(email).then(() => {
      const currentLang = localStorage.getItem('portfolio_lang') || 'id';
      const toastMsg = window.siteTranslations && window.siteTranslations[currentLang]
        ? window.siteTranslations[currentLang].toast_copied
        : 'Email berhasil disalin ke clipboard!';
      
      showToast(toastMsg);
      const originalText = copyBtn.textContent;
      copyBtn.textContent = '✓';
      setTimeout(() => {
        const dict = window.siteTranslations && window.siteTranslations[currentLang];
        copyBtn.textContent = (dict && dict.contact_copy_btn) ? dict.contact_copy_btn : originalText;
      }, 2500);
    }).catch(() => {
      // Fallback
      prompt('Salin email:', email);
    });
  });

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
}

/**
 * Language Switcher System (ID / EN)
 */
function initLanguageSwitcher() {
  const currentLang = localStorage.getItem('portfolio_lang') || 'id';
  applyLanguage(currentLang);

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const targetLang = e.currentTarget.getAttribute('data-lang');
      if (targetLang) {
        applyLanguage(targetLang);
      }
    });
  });
}

function applyLanguage(lang) {
  if (!window.siteTranslations || !window.siteTranslations[lang]) return;
  
  localStorage.setItem('portfolio_lang', lang);
  document.documentElement.lang = lang;

  // Update active status on all switcher buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    const isActive = btn.getAttribute('data-lang') === lang;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  const dict = window.siteTranslations[lang];

  // Update all elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key] !== undefined) {
      if (el.hasAttribute('data-i18n-html')) {
        setSafeHtml(el, dict[key]);
      } else {
        el.textContent = dict[key];
      }
    }
  });

  // Update accordion status hints based on their current open/closed state
  document.querySelectorAll('.usecase-accordion-item').forEach(item => {
    const hint = item.querySelector('.usecase-status-hint');
    if (!hint) return;
    const isOpen = item.classList.contains('is-open');
    hint.textContent = isOpen
      ? (dict.usecase_hint_close || (lang === 'en' ? 'Close' : 'Tutup'))
      : (dict.usecase_hint_open || (lang === 'en' ? 'View Details' : 'Lihat Detail'));
  });
}

/**
 * Lightbox Modal for Architecture Diagrams
 */
function initLightbox() {
  const modal = document.getElementById('lightboxModal');
  const modalImg = document.getElementById('lightboxImg');
  const modalCaption = document.getElementById('lightboxCaption');
  const modalClose = document.getElementById('lightboxClose');

  if (!modal || !modalImg) return;

  const openLightbox = (trigger) => {
    const src = trigger.getAttribute('data-lightbox-src');
    const captionKey = trigger.getAttribute('data-lightbox-caption-key');
    const currentLang = localStorage.getItem('portfolio_lang') || 'id';

    modalImg.src = src;
    if (modalCaption) {
      if (captionKey && window.siteTranslations && window.siteTranslations[currentLang] && window.siteTranslations[currentLang][captionKey]) {
        modalCaption.textContent = window.siteTranslations[currentLang][captionKey];
      } else {
        modalCaption.textContent = trigger.getAttribute('data-lightbox-caption') || '';
      }
    }
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  // Event delegation: works even when translation HTML is dynamically updated
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-lightbox-src]');
    if (trigger) {
      e.preventDefault();
      openLightbox(trigger);
      return;
    }

    if (e.target.closest('#lightboxClose') || e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
      return;
    }

    if (e.key === 'Enter' || e.key === ' ') {
      const trigger = e.target.closest('[data-lightbox-src]');
      if (trigger && document.activeElement === trigger) {
        e.preventDefault();
        openLightbox(trigger);
      }
    }
  });
}

function updateAccordionHint(item, open) {
  const hint = item.querySelector('.usecase-status-hint');
  if (!hint) return;
  const currentLang = localStorage.getItem('portfolio_lang') || 'id';
  const dict = window.siteTranslations && window.siteTranslations[currentLang];
  if (open) {
    hint.textContent = (dict && dict.usecase_hint_close) ? dict.usecase_hint_close : (currentLang === 'en' ? 'Close' : 'Tutup');
  } else {
    hint.textContent = (dict && dict.usecase_hint_open) ? dict.usecase_hint_open : (currentLang === 'en' ? 'View Details' : 'Lihat Detail');
  }
}

function setAccordionItemState(item, open) {
  const headerBtn = item.querySelector('.usecase-accordion-header');
  const body = item.querySelector('.usecase-accordion-body');
  item.classList.toggle('is-open', open);
  if (headerBtn) headerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (body) body.style.display = open ? 'block' : 'none';
  updateAccordionHint(item, open);
}

function handleAccordionHash() {
  const hash = window.location.hash;
  if (!hash) return;
  try {
    const targetEl = document.querySelector(hash);
    if (!targetEl) return;
    const parentItem = targetEl.closest('.usecase-accordion-item') || (targetEl.classList.contains('usecase-accordion-item') ? targetEl : null);
    if (parentItem) {
      setAccordionItemState(parentItem, true);
      setTimeout(() => parentItem.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200);
    }
  } catch (_) {
    // Ignore invalid query selector from arbitrary hash
  }
}

/**
 * Interactive Use Case Accordion List (Robust & Accessible)
 */
function initUseCaseAccordion() {
  const accordionItems = document.querySelectorAll('.usecase-accordion-item');
  if (accordionItems.length === 0) return;

  window.toggleUseCaseItem = function(idOrEl) {
    const item = typeof idOrEl === 'string'
      ? document.getElementById(idOrEl)
      : (idOrEl && idOrEl.closest ? idOrEl.closest('.usecase-accordion-item') : null);
    if (item) setAccordionItemState(item, !item.classList.contains('is-open'));
  };

  window.expandAllUseCases = () => accordionItems.forEach(item => setAccordionItemState(item, true));
  window.collapseAllUseCases = () => accordionItems.forEach(item => setAccordionItemState(item, false));

  accordionItems.forEach(item => setAccordionItemState(item, item.classList.contains('is-open')));

  document.addEventListener('click', (e) => {
    const headerBtn = e.target.closest('.usecase-accordion-header');
    if (headerBtn) {
      const item = headerBtn.closest('.usecase-accordion-item');
      if (item) setAccordionItemState(item, !item.classList.contains('is-open'));
      return;
    }
    if (e.target.closest('#btnExpandAllCases')) {
      window.expandAllUseCases();
    } else if (e.target.closest('#btnCollapseAllCases')) {
      window.collapseAllUseCases();
    }
  });

  handleAccordionHash();
  window.addEventListener('hashchange', handleAccordionHash);
}
