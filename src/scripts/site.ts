// Encoded to keep the phone number out of HTML and basic text scrapers.
const phone = () => atob('Nzk1MTEyNTk4OTc=');

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-reveal-phone]')) {
  const link = button.parentElement?.querySelector<HTMLAnchorElement>('[data-phone-number]');
  if (!link) continue;

  button.hidden = false;
  button.addEventListener('click', () => {
    const digits = phone();
    const [, country, area, prefix, pair, last] = /^(\d)(\d{3})(\d{3})(\d{2})(\d{2})$/.exec(digits) ?? [];
    link.href = `tel:+${digits}`;
    link.textContent = `+${country} (${area}) ${prefix}-${pair}-${last}`;
    link.hidden = false;
    button.hidden = true;
    link.focus();
  });
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-whatsapp]')) {
  button.hidden = false;
  button.addEventListener('click', () => {
    const url = new URL(`https://wa.me/${phone()}`);
    if (button.dataset.whatsapp === 'with-greeting') {
      url.searchParams.set('text', 'Добрый день! Хочу попасть к Вам на экскурсию!');
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  });
}

function connectDialog(dialog: HTMLDialogElement, closeButton: HTMLButtonElement) {
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      dialog.close();
    }
  });
}

const menuButton = document.querySelector<HTMLButtonElement>('[data-menu-open]');
const menu = document.querySelector<HTMLDialogElement>('#navigation-panel');
const closeMenu = menu?.querySelector<HTMLButtonElement>('[data-menu-close]');

if (menuButton && menu && closeMenu) {
  menuButton.hidden = false;
  connectDialog(menu, closeMenu);
  menuButton.addEventListener('click', () => {
    menu.showModal();
    menuButton.setAttribute('aria-expanded', 'true');
  });
  menu.addEventListener('close', () => menuButton.setAttribute('aria-expanded', 'false'));
  for (const link of menu.querySelectorAll<HTMLAnchorElement>('nav a')) {
    link.addEventListener('click', () => {
      menu.close();
      if (link.hash && link.pathname === location.pathname) {
        document.getElementById(link.hash.slice(1))?.scrollIntoView();
      }
    });
  }
}

function connectGallery(gallery: HTMLElement) {
  const slides = Array.from(gallery.querySelectorAll<HTMLElement>('[data-slide]'));
  const selectors = Array.from(gallery.querySelectorAll<HTMLButtonElement>('[data-dot]'));
  const status = gallery.querySelector<HTMLElement>('[data-gallery-status]');
  const dialog = gallery.querySelector<HTMLDialogElement>('[data-lightbox]');
  const close = dialog?.querySelector<HTMLButtonElement>('[data-lightbox-close]');
  const enlarged = dialog?.querySelector<HTMLImageElement>('[data-lightbox-image]');
  const caption = dialog?.querySelector<HTMLElement>('[data-lightbox-caption]');
  const toggle = gallery.querySelector<HTMLButtonElement>('[data-autoplay-toggle]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  if (slides.length === 0 || !dialog || !close || !enlarged || !caption) return;

  let current = 0;
  let paused = motion.matches;
  let onScreen = false;
  let hovered = false;
  let timer: number | undefined;
  let gesture: { x: number; y: number } | undefined;

  function show(index: number, announce = false) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, position) => { slide.hidden = position !== current; });
    selectors.forEach((button, position) => {
      if (position === current) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    if (announce && status) {
      status.textContent = slides[current].querySelector('figcaption')?.textContent ?? '';
    }
  }

  function resetTimer() {
    window.clearTimeout(timer);
    if (!toggle || paused || !onScreen || hovered || document.hidden ||
        gallery.matches(':focus-within') || dialog?.open) return;

    timer = window.setTimeout(() => {
      show(current + 1);
      resetTimer();
    }, 5000);
  }

  function updateToggle() {
    if (toggle) toggle.textContent = paused ? 'Автопрокрутка' : 'Пауза';
    resetTimer();
  }

  function change(index: number) {
    show(index, true);
    resetTimer();
  }

  gallery.dataset.enhanced = '';
  show(0);
  gallery.querySelectorAll<HTMLElement>('[data-gallery-controls]').forEach((control) => { control.hidden = false; });
  connectDialog(dialog, close);
  dialog.addEventListener('close', resetTimer);

  for (const slide of slides) {
    const link = slide.querySelector<HTMLAnchorElement>('[data-photo]');
    const image = link?.querySelector('img');
    if (!link || !image) continue;

    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      enlarged.src = link.href;
      enlarged.alt = image.alt;
      caption.textContent = slide.querySelector('figcaption')?.textContent ?? '';
      dialog.showModal();
      resetTimer();
    });
  }

  if (slides.length < 2) return;

  gallery.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((button) => {
    button.addEventListener('click', () => change(current + Number(button.dataset.step)));
  });
  selectors.forEach((button, index) => button.addEventListener('click', () => change(index)));

  gallery.addEventListener('keydown', (event) => {
    if (dialog.open || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    if (event.target instanceof HTMLElement && event.target.closest('[data-photo]')) {
      const index = (current + (event.key === 'ArrowRight' ? 1 : -1) + slides.length) % slides.length;
      change(index);
      slides[index].querySelector<HTMLAnchorElement>('[data-photo]')?.focus({ preventScroll: true });
    } else {
      change(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });

  const viewport = gallery.querySelector<HTMLElement>('.gallery__viewport');
  viewport?.addEventListener('touchstart', (event) => {
    gesture = event.touches.length === 1
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
      : undefined;
  }, { passive: true });
  viewport?.addEventListener('touchend', (event) => {
    if (!gesture) return;
    const x = event.changedTouches[0].clientX - gesture.x;
    const y = event.changedTouches[0].clientY - gesture.y;
    gesture = undefined;
    if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(y) * 1.5) {
      if (event.cancelable) event.preventDefault();
      change(current + (x < 0 ? 1 : -1));
    }
  });
  viewport?.addEventListener('touchcancel', () => { gesture = undefined; });

  if (!toggle) return;

  toggle.addEventListener('click', () => {
    paused = !paused;
    updateToggle();
  });
  gallery.addEventListener('pointerenter', (event) => {
    hovered = event.pointerType === 'mouse';
    resetTimer();
  });
  gallery.addEventListener('pointerleave', () => { hovered = false; resetTimer(); });
  gallery.addEventListener('focusin', resetTimer);
  gallery.addEventListener('focusout', () => window.setTimeout(resetTimer, 0));
  document.addEventListener('visibilitychange', resetTimer);
  motion.addEventListener('change', () => {
    paused = motion.matches;
    updateToggle();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      resetTimer();
    }, { threshold: 0.25 }).observe(gallery);
  }
  updateToggle();
}

document.querySelectorAll<HTMLElement>('[data-gallery]').forEach(connectGallery);
