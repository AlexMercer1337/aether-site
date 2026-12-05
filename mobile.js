// Progressive enhancements shared by the homepage and static help.
const mobileLayout = window.matchMedia('(max-width: 800px), (max-width: 1000px) and (max-height: 500px)');
const mobileHeader = document.querySelector('.header');
const menuToggle = document.querySelector('.menu-toggle');
const mobileNav = document.getElementById('site-navigation');
const galleryZoom = document.querySelector('.gallery-zoom');
const galleryScreen = document.getElementById('gallery-screen');
const gallery = document.getElementById('gallery');
let mobileEvents;
let headerObserver;

function measureMobileHeader() {
  if (mobileLayout.matches && mobileHeader) {
    const topInset = Number.parseFloat(getComputedStyle(mobileHeader).top) || 8;
    document.documentElement.style.setProperty('--mobile-header-offset', `${Math.ceil(mobileHeader.getBoundingClientRect().height + topInset + 16)}px`);
  }
}
function setMenu(open, restoreFocus = false) {
  mobileHeader?.toggleAttribute('data-menu-open', open);
  menuToggle?.setAttribute('aria-expanded', String(open));
  measureMobileHeader();
  if (restoreFocus) menuToggle?.focus({ preventScroll: true });
}
function setGalleryZoom(zoomed) {
  galleryScreen?.toggleAttribute('data-zoomed', zoomed);
  gallery?.toggleAttribute('data-gallery-zoomed', zoomed);
  if (galleryZoom) {
    galleryZoom.setAttribute('aria-expanded', String(zoomed));
    galleryZoom.textContent = zoomed ? 'Показать целиком' : 'Увеличить изображение';
  }
  if (galleryScreen) { galleryScreen.scrollTop = 0; galleryScreen.scrollLeft = 0; }
}
function startMobileControls() {
  if (mobileEvents) return;
  mobileEvents = new AbortController();
  const { signal } = mobileEvents;
  if (menuToggle && mobileHeader && mobileNav) {
    mobileHeader.setAttribute('data-mobile-ready', '');
    menuToggle.hidden = false;
    menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'), { signal });
    mobileNav.addEventListener('click', event => {
      if (!(event.target instanceof Element) || !event.target.closest('a') || !mobileLayout.matches) return;
      const link = event.target.closest('a');
      setMenu(false);
      if (link.hash && link.pathname === location.pathname && link.origin === location.origin) {
        const destination = document.getElementById(link.hash.slice(1));
        if (!destination) return;
        event.preventDefault();
        // Focus the heading without the browser scrolling the entire tall section.
        const focusTarget = destination.querySelector('h1, h2') || destination;
        focusTarget.setAttribute('tabindex', '-1');
        focusTarget.focus({ preventScroll: true });
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
        const offset = Number.parseFloat(getComputedStyle(destination).scrollMarginTop) || 0;
        window.scrollTo({ top: Math.max(0, window.scrollY + destination.getBoundingClientRect().top - offset),
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      }
    }, { signal });
    document.addEventListener('pointerdown', event => {
      if (mobileHeader.hasAttribute('data-menu-open') && event.target instanceof Node && !mobileHeader.contains(event.target)) {
        setMenu(false, mobileNav.contains(document.activeElement));
      }
    }, { signal });
    if (typeof ResizeObserver === 'function') {
      headerObserver = new ResizeObserver(measureMobileHeader);
      headerObserver.observe(mobileHeader);
    }
  }
  if (galleryZoom && galleryScreen) {
    galleryZoom.hidden = false;
    galleryZoom.addEventListener('click', () => setGalleryZoom(galleryZoom.getAttribute('aria-expanded') !== 'true'), { signal });
    for (const screenButton of document.querySelectorAll('[data-screen]')) {
      screenButton.addEventListener('click', () => setGalleryZoom(false), { signal });
    }
  }
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (mobileHeader?.hasAttribute('data-menu-open')) { setMenu(false, true); event.preventDefault(); }
    else if (galleryScreen?.hasAttribute('data-zoomed')) { setGalleryZoom(false); galleryZoom?.focus({ preventScroll: true }); event.preventDefault(); }
  }, { signal });
  mobileLayout.addEventListener('change', () => {
    const navHadFocus = mobileNav?.contains(document.activeElement);
    setMenu(false, mobileLayout.matches && navHadFocus);
    setGalleryZoom(false);
  }, { signal });
  window.addEventListener('resize', measureMobileHeader, { passive: true, signal });
  measureMobileHeader();
}
window.addEventListener('pagehide', () => {
  mobileEvents?.abort(); mobileEvents = undefined;
  headerObserver?.disconnect(); headerObserver = undefined;
});
window.addEventListener('pageshow', startMobileControls);
startMobileControls();
