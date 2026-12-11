// Tus Cirios · Web de pruebas

document.addEventListener('DOMContentLoaded', () => {
  // Menú móvil
  const toggle = document.querySelector('.header__toggle');
  const nav = document.querySelector('.header__nav');

  if (toggle && nav) {
    const close = () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menú');
    };
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    });
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', close));
  }

  // Galería: filtros (también desde el enlace, p. ej. galeria.html?filtro=iconos)
  const filters = document.querySelectorAll('.filter');
  const works = Array.from(document.querySelectorAll('.work'));
  const empty = document.querySelector('.gallery__empty');

  const applyFilter = (value) => {
    let visible = 0;
    filters.forEach((btn) => {
      const active = btn.dataset.filter === value;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    works.forEach((work) => {
      const tags = (work.dataset.tags || '').split(' ');
      const show = value === 'todos' || tags.includes(value);
      work.classList.toggle('is-hidden', !show);
      if (show) visible++;
    });
    if (empty) empty.hidden = visible !== 0;
  };

  if (filters.length) {
    filters.forEach((btn) => btn.addEventListener('click', () => {
      applyFilter(btn.dataset.filter);
      const url = new URL(window.location);
      if (btn.dataset.filter === 'todos') url.searchParams.delete('filtro');
      else url.searchParams.set('filtro', btn.dataset.filter);
      history.replaceState(null, '', url);
    }));
    const initial = new URLSearchParams(window.location.search).get('filtro');
    if (initial && document.querySelector(`.filter[data-filter="${CSS.escape(initial)}"]`)) applyFilter(initial);
  }

  // Galería: visor de imágenes
  const box = document.querySelector('.lightbox');
  if (box && works.length) {
    const img = box.querySelector('img');
    const caption = box.querySelector('figcaption');
    let current = 0;
    let lastFocus = null;
    const visibleWorks = () => works.filter((w) => !w.classList.contains('is-hidden'));

    const show = (work) => {
      const list = visibleWorks();
      current = list.indexOf(work);
      const source = work.querySelector('img');
      img.src = source.src;
      img.alt = source.alt;
      caption.textContent = work.querySelector('figcaption').textContent;
    };
    const open = (work) => {
      lastFocus = document.activeElement;
      show(work);
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      box.querySelector('.lightbox__close').focus();
    };
    const close = () => {
      box.hidden = true;
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    const step = (dir) => {
      const list = visibleWorks();
      show(list[(current + dir + list.length) % list.length]);
    };

    works.forEach((work) => work.querySelector('.work__open').addEventListener('click', () => open(work)));
    box.querySelector('.lightbox__close').addEventListener('click', close);
    box.querySelector('.lightbox__nav--prev').addEventListener('click', () => step(-1));
    box.querySelector('.lightbox__nav--next').addEventListener('click', () => step(1));
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    document.addEventListener('keydown', (e) => {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
  }

  // Aparición suave de las secciones al hacer scroll
  const items = document.querySelectorAll('.section__head, .trait, .piece, .prices, .order, .contact, .cta');
  if (!('IntersectionObserver' in window)) return;
  items.forEach((el) => el.classList.add('reveal'));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach((el) => observer.observe(el));
});
