document.documentElement.classList.add('js-motion');

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
const header = document.querySelector('.site-header');

function closeMenu({ returnFocus = false } = {}) {
  if (!toggle || !nav) return;
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Abrir menu');
  if (returnFocus) toggle.focus();
}

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => closeMenu());
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      closeMenu({ returnFocus: true });
    }
  });

  document.addEventListener('click', event => {
    if (nav.classList.contains('open') &&
        !nav.contains(event.target) &&
        !toggle.contains(event.target)) closeMenu();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 650) closeMenu();
  }, { passive: true });
}

// Prevent the fixed WhatsApp action from overlapping the final footer links on short screens.
const whatsappAction = document.querySelector('.whatsapp-float');
if (whatsappAction) {
  whatsappAction.addEventListener('focus', () => whatsappAction.classList.add('is-focused'));
  whatsappAction.addEventListener('blur', () => whatsappAction.classList.remove('is-focused'));
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Header depth is subtle: it reinforces the fixed navigation without competing with content.
const updateHeader = () => {
  if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
};
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

// Reveal content progressively, but never hide it if motion APIs are unavailable.
const revealItems = document.querySelectorAll('.reveal');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -36px 0px' });
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}

// Keep navigation context clear while the visitor moves through the main sections.
if ('IntersectionObserver' in window) {
  const sectionLinks = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach(link => {
        if (link.getAttribute('href') === '#' + entry.target.id) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  document.querySelectorAll('main section[id]').forEach(section => sectionObserver.observe(section));
}

// If the visitor changes the OS motion preference mid-session, keep the experience accessible.
reduceMotion.addEventListener?.('change', event => {
  if (!event.matches) return;
  revealItems.forEach(item => item.classList.add('is-visible'));
});
