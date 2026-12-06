const screens = {
  dashboard: {
    image: 'assets/beta31-dashboard.png',
    width: 1760,
    height: 1270,
    alt: 'Главная beta.31: повестка дня, главный фокус и продолжение учёбы и чтения.',
    caption: 'Мой день · beta.31 · тестовые данные',
  },
  space: {
    image: 'assets/beta31-study-space.png',
    width: 1760,
    height: 910,
    alt: 'Пространство «Учебная неделя» beta.31: широкая карточка учёбы, книги и календарь.',
    caption: 'Учебная неделя · beta.31 · тестовые данные',
  },
  study: {
    image: 'assets/beta32-study-session.png',
    width: 1100,
    height: 820,
    alt: 'Режим занятия Учёбы: шаги курса, цель, таймер, практика и иллюстрация аккорда F major.',
    caption: 'Учёба · интерфейс beta.32 · снимок приёмочной сборки на тестовых данных. Ответы ИИ смоделированы.',
  },
};
const image = document.getElementById('demo-image');
const caption = document.getElementById('demo-caption');
const buttons = document.querySelectorAll('[data-screen]');
const demoScreen = document.querySelector('.demo-screen');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let screenRequest = 0;
let imageAnimation;
let captionAnimation;

function cancelScreenAnimation() {
  imageAnimation?.cancel();
  captionAnimation?.cancel();
}

reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    screenRequest++;
    cancelScreenAnimation();
  }
});
window.addEventListener('pagehide', () => {
  screenRequest++;
  cancelScreenAnimation();
});

for (const button of buttons) {
  button.addEventListener('click', () => {
    const screen = screens[button.dataset.screen];
    if (!screen || button.getAttribute('aria-pressed') === 'true') return;
    const request = ++screenRequest;
    cancelScreenAnimation();
    image.width = screen.width;
    image.height = screen.height;
    image.src = screen.image;
    image.alt = screen.alt;
    demoScreen.dataset.frame = button.dataset.screen;
    caption.textContent = screen.caption;
    for (const candidate of buttons) {
      const active = candidate === button;
      candidate.classList.toggle('active', active);
      candidate.setAttribute('aria-pressed', String(active));
    }
    if (reducedMotion.matches || typeof image.animate !== 'function') return;
    void image.decode().then(() => {
      if (request !== screenRequest || !image.isConnected || reducedMotion.matches) return;
      imageAnimation = image.animate(
        [{ opacity: .35, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
      captionAnimation = caption.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 240 });
    }).catch(() => {
      // A failed image still exposes its alt text; switching remains available.
    });
  });
}

document.getElementById('gallery').dataset.enhanced = '';

