const legacyRoutes = {"home":{"demo":"demo.html#demo","gallery":"demo.html#gallery","getting-started":"help.html#getting-started","beta":"releases.html#beta","release-history":"releases.html#release-history","access":"access.html#access","testers":"access.html#testers","faq":"help.html#faq","day-title":"demo.html#day-title","demo-title":"demo.html#demo-title","release-title":"releases.html#release-title","beta-title":"releases.html#beta-title","history-title":"releases.html#history-title","access-title":"access.html#access-title","faq-title":"help.html#faq-title","start-title":"help.html#start-title","testers-title":"access.html#testers-title","closing-title":"access.html#access","day-example":"demo.html#demo","day-form":"demo.html#demo","shared-focus-title":"demo.html#demo","shared-day-count":"demo.html#demo","example-space-views":"demo.html#demo","example-start-lesson":"demo.html#demo","day-context":"demo.html#demo","day-focus-title":"demo.html#demo","day-focus-status":"demo.html#demo","day-count":"demo.html#demo","day-progress":"demo.html#demo","upcoming-title":"demo.html#demo","example-course-title":"demo.html#demo","example-next-topic":"demo.html#demo","example-course-count":"demo.html#demo","example-course-percent":"demo.html#demo","example-course-progress":"demo.html#demo","example-book-title":"demo.html#demo","example-reading-progress":"demo.html#demo","example-lesson":"demo.html#demo","example-lesson-title":"demo.html#demo","example-lesson-status":"demo.html#demo","example-complete-lesson":"demo.html#demo","example-return-to-day":"demo.html#demo","example-schedule-title":"demo.html#demo","day-announcement":"demo.html#demo","demo-provenance":"demo.html#gallery","demo-figure":"demo.html#gallery","demo-scroll-note":"demo.html#gallery","gallery-screen":"demo.html#gallery","demo-image":"demo.html#gallery","demo-caption":"demo.html#gallery","beta-code-note":"releases.html#beta","history-updated":"releases.html#release-history","contact-note":"access.html#access"},"help":{"access":"access.html#access","access-title":"access.html#access-title","testers":"access.html#testers","testers-title":"access.html#testers-title","possibilities":"index.html#possibilities","possibilities-title":"index.html#possibilities-title","access-help":"access.html#access-help","access-help-title":"access.html#access-help-title"},"demo":{"possibilities":"index.html#possibilities","possibilities-title":"index.html#possibilities-title"}};
const go=()=>{const id=location.hash.slice(1);const destination=legacyRoutes[document.body.dataset.page]?.[id];if(destination){location.replace(new URL(destination,location.href));return;}const target=document.getElementById(id);if(!target)return;const closed=[];for(let element=target;element;element=element.parentElement)if(element instanceof HTMLDetailsElement&&!element.open)closed.push(element);for(const detail of closed.reverse())detail.open=true;if(closed.length)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));};window.addEventListener('hashchange',go);go();
function updateCompactVisibility(){document.documentElement.classList.toggle('page-hidden',document.hidden);}
document.addEventListener('visibilitychange',updateCompactVisibility);updateCompactVisibility();
// Follow page sections independently of the visual order of header links.
const header = document.querySelector('.header');
const backToTop = document.querySelector('.back-to-top');
const pageFooter = document.querySelector('.footer');
const sectionLinks = [...document.querySelectorAll('.header [data-section-link]')].map(link => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
})).filter(entry => entry.section);
let navigationFrame = 0;
function updateNavigation() {
  navigationFrame = 0;
  if (backToTop) {
    const atTop = window.scrollY <= 8;
    if (atTop && document.activeElement === backToTop) header?.querySelector('.brand')?.focus({ preventScroll: true });
    backToTop.hidden = atTop;
    if (!atTop && pageFooter) {
      const bodyScale = Number.parseFloat(getComputedStyle(document.body).zoom) || 1;
      const footerGap = Number.parseFloat(getComputedStyle(backToTop).getPropertyValue('--back-top-footer-gap')) || 24;
      const clearance = Math.max(0, (window.innerHeight - pageFooter.getBoundingClientRect().top) / bodyScale + footerGap);
      const nextClearance = `${Math.round(clearance * 100) / 100}px`;
      if (backToTop.style.getPropertyValue('--back-top-footer-clearance') !== nextClearance) {
        backToTop.style.setProperty('--back-top-footer-clearance', nextClearance);
      }
    }
  }
  const bar = document.querySelector('.background-tools, .sketch-tools') || header;
  // A compact page can reach its end before the last section meets the header.
  const atPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const readingLine = atPageEnd ? window.innerHeight : Math.max(0, bar.getBoundingClientRect().bottom) + 48;
  let current = null;
  let closestTop = -Infinity;
  for (const entry of sectionLinks) {
    const top = entry.section.getBoundingClientRect().top;
    if (top <= readingLine && top > closestTop) {
      current = entry.link;
      closestTop = top;
    }
  }
  for (const { link } of sectionLinks) {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
function scheduleNavigation() {
  if (!navigationFrame) navigationFrame = requestAnimationFrame(updateNavigation);
}
window.addEventListener('scroll', scheduleNavigation, { passive: true });
window.addEventListener('resize', scheduleNavigation);
const footerLayoutObserver = pageFooter && typeof ResizeObserver === 'function' ? new ResizeObserver(scheduleNavigation) : null;
function observeNavigationLayout() {
  footerLayoutObserver?.observe(document.body);
  scheduleNavigation();
}
window.addEventListener('pageshow', observeNavigationLayout);
window.addEventListener('pagehide', () => {
  cancelAnimationFrame(navigationFrame);
  navigationFrame = 0;
  footerLayoutObserver?.disconnect();
});
observeNavigationLayout();
