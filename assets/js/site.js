/* ==========================================================
   Белая линия — логика сайта.
   Все данные (врачи, цены, отзывы) берутся из data/clinic.json.
   ========================================================== */
(() => {
  const DATA_URL = 'data/clinic.json';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const ICONS = {
    implant: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6l1 3H8l1-3Z"/><path d="M9.5 6h5l-.6 4h-3.8L9.5 6Z"/><path d="M10.2 10h3.6l-.5 8.6L12 21l-1.3-2.4L10.2 10Z"/><path d="M10.4 13h3.2M10.7 16.5h2.6"/></svg>',
    braces: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18"/><rect x="5" y="9" width="4" height="6" rx="1"/><rect x="10" y="9" width="4" height="6" rx="1"/><rect x="15" y="9" width="4" height="6" rx="1"/></svg>',
    tooth: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c-1.6 0-2.5.9-3.6.9S6.7 3 5.4 4.2C4.3 5.2 4 6.8 4 8.3c0 2 .6 3.3 1.1 5 .4 1.5.5 3.6.9 5.1.3 1.1 1 1.6 1.6 1.2.7-.5.9-1.6 1-2.6l.2-2.4c.1-1.1.6-1.8 1.2-1.8s1.1.7 1.2 1.8l.2 2.4c.1 1 .3 2.1 1 2.6.6.4 1.3-.1 1.6-1.2.4-1.5.5-3.6.9-5.1.5-1.7 1.1-3 1.1-5 0-1.5-.3-3.1-1.4-4.1C17.3 3 16.6 3.9 15.5 3.9 14.4 3.9 13.6 3 12 3Z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v5.5c0 4.3 3 7.9 7 9.5 4-1.6 7-5.2 7-9.5V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z"/><path d="M18 16.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z"/></svg>',
    child: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c.9 1.4 2.1 2.1 3.5 2.1s2.6-.7 3.5-2.1"/><path d="M9 9.5h.01M15 9.5h.01"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h3l1.5 4.5L8.6 9.3a12 12 0 0 0 5.6 5.6l1.8-1.9L20 14.5V18a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4 6.2 2 2 0 0 1 6 3Z"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/></svg>'
  };

  const esc = (str) => String(str ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let DATA = null;
  let lastOrder = '';

  /* ---------- Утилиты ---------- */
  async function loadData() {
    if (DATA) return DATA;
    const res = await fetch(DATA_URL);
    if (!res.ok) throw new Error('Не удалось загрузить данные');
    DATA = await res.json();
    return DATA;
  }

  function money(n) {
    return Number(n).toLocaleString('ru-RU');
  }

  function scrollReveal() {
    const items = $$('.reveal:not(.is-in)');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    items.forEach((el, i) => {
      el.style.transitionDelay = Math.min(i % 4, 3) * 60 + 'ms';
      io.observe(el);
    });
  }

  /* ---------- Шапка и контакты ---------- */
  function renderContacts(c) {
    $$('[data-phone]').forEach((el) => { el.textContent = c.phone; });
    $$('[data-phone-link]').forEach((el) => { el.href = c.phoneHref; });
    $$('[data-address]').forEach((el) => { el.textContent = c.address; });
    $$('[data-hours]').forEach((el) => { el.textContent = c.hours; });
    $$('[data-email]').forEach((el) => {
      el.textContent = c.email;
      el.href = 'mailto:' + c.email;
    });
    $$('[data-tg]').forEach((el) => { el.href = 'https://t.me/' + c.telegram; });
    $$('[data-map]').forEach((el) => { el.href = c.mapUrl; });
    const year = $('#year');
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ---------- Направления ---------- */
  function directionCard(d) {
    return `<a class="direction-card reveal" href="napravleniya.html#${d.id}">
      <span class="direction-icon">${ICONS[d.icon] || ICONS.tooth}</span>
      <h3>${esc(d.title)}</h3>
      <p>${esc(d.short)}</p>
      <span class="meta"><span>${esc(d.priceFrom)}</span><span>Подробнее →</span></span>
    </a>`;
  }

  function renderDirections() {
    const home = $('#directions-grid');
    if (home) home.innerHTML = DATA.directions.map(directionCard).join('');
    const page = $('#directions-page');
    if (page) {
      page.innerHTML = DATA.directions.map((d) => `<article class="direction-block reveal" id="${d.id}">
        <div>
          <h2>${esc(d.title)}</h2>
          <p>${esc(d.description)}</p>
          <ul class="checks">${d.bullets.map((b) => `<li>${ICONS.check}<span>${esc(b)}</span></li>`).join('')}</ul>
          <a class="btn btn--primary" href="index.html#zapis" data-book="${esc(d.title)}">Записаться на консультацию</a>
        </div>
        <aside class="direction-aside">
          <div class="from">Стоимость</div>
          <div class="price">${esc(d.priceFrom)}</div>
          <ul>${DATA.priceCategories
            .find((c) => c.id === directionPriceCategory(d.id))
            ?.items.slice(0, 4)
            .map((i) => `<li><span>${esc(i.name)}</span><span>${esc(i.price)}</span></li>`)
            .join('') || ''}</ul>
          <a class="btn btn--ghost btn--block" href="ceny.html">Весь прайс</a>
        </aside>
      </article>`).join('');
    }
  }

  function directionPriceCategory(id) {
    return ({ implantaciya: 'implant', ortodontia: 'orto', terapia: 'terapia', gigiena: 'gigiena', estetika: 'estetika', deti: 'deti' })[id] || 'terapia';
  }

  /* ---------- До и после ---------- */
  function renderCases() {
    const wrap = $('#cases-grid');
    if (!wrap) return;
    wrap.innerHTML = DATA.cases.map((c) => `<article class="case-card reveal">
      <div class="case-viewer" data-viewer>
        <img src="${esc(c.before)}" alt="До лечения: ${esc(c.title)}" loading="lazy">
        <img class="case-after" src="${esc(c.after)}" alt="После лечения: ${esc(c.title)}" loading="lazy">
        <span class="case-chip case-chip--before">До</span>
        <span class="case-chip case-chip--after">После</span>
        <span class="case-handle" aria-hidden="true"></span>
        <input class="case-range" type="range" min="0" max="100" value="50" step="1"
          aria-label="До и после: ${esc(c.title)}. Сравните результат.">
      </div>
      <div class="case-body">
        <h3>${esc(c.title)}</h3>
        <p>${esc(c.description)}</p>
        <div class="case-tags">${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      </div>
    </article>`).join('');

    $$('[data-viewer]').forEach((viewer) => {
      const range = $('.case-range', viewer);
      const after = $('.case-after', viewer);
      const handle = $('.case-handle', viewer);
      const apply = () => {
        const v = Number(range.value);
        after.style.clipPath = `inset(0 0 0 ${v}%)`;
        handle.style.left = v + '%';
      };
      range.addEventListener('input', apply);
      apply();
    });
  }

  /* ---------- Врачи ---------- */
  function doctorCard(d, wide) {
    return `<article class="doctor-card reveal" id="${d.id}">
      <div class="doctor-photo"><img src="${esc(d.photo)}" alt="${esc(d.name)} — ${esc(d.role)}" loading="lazy"></div>
      <div class="doctor-body">
        <h3>${esc(d.name)}</h3>
        <div class="doctor-role">${esc(d.role)}</div>
        <div class="tags">${d.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        ${wide ? `<p class="about">${esc(d.about)}</p>
          <div class="edu"><span><b>Стаж:</b> ${esc(d.experience)}</span><span><b>Образование:</b> ${esc(d.education.join(' · '))}</span></div>
          <a class="link-arrow" href="index.html#zapis" data-book="${esc(d.name)}" style="margin-top:18px">Записаться к врачу →</a>` : `
          <div class="doctor-exp"><span>Стаж ${esc(d.experience)}</span><a class="link-arrow" href="${esc(d.slug)}">Профиль →</a></div>`}
      </div>
    </article>`;
  }

  function renderDoctors() {
    const home = $('#doctors-grid');
    if (home) home.innerHTML = DATA.doctors.map((d) => doctorCard(d, false)).join('');
    const page = $('#doctors-page');
    if (page) page.innerHTML = DATA.doctors.map((d) => doctorCard(d, true)).join('');
  }

  /* ---------- Отзывы ---------- */
  function renderReviews() {
    const wrap = $('#reviews-grid');
    if (!wrap) return;
    const avg = (DATA.reviews.reduce((s, r) => s + r.rating, 0) / DATA.reviews.length).toFixed(1).replace('.', ',');
    const summary = $('#rating-summary');
    if (summary) summary.innerHTML = `<b>${avg}</b> <span>★ средняя оценка<br>по ${DATA.reviews.length} отзывам</span>`;
    wrap.innerHTML = DATA.reviews.map((r) => `<article class="review reveal">
      <div class="review-stars" aria-label="Оценка ${r.rating} из 5">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
      <p class="review-text">«${esc(r.text)}»</p>
      <div class="review-foot">
        <span class="avatar">${esc(r.name.charAt(0))}</span>
        <div><b>${esc(r.name)}</b><span>${esc(r.date)} · ${esc(r.tag)}</span></div>
      </div>
    </article>`).join('');
  }

  /* ---------- Прайс ---------- */
  function renderPricePreview() {
    const wrap = $('#price-preview');
    if (!wrap) return;
    const rows = DATA.priceCategories.map((c) => c.items[0]);
    wrap.innerHTML = '<div class="price-card">' + rows.map((i) => `<div class="price-row">
      <span>${esc(i.name)}${i.note ? `<small>${esc(i.note)}</small>` : ''}</span>
      <span class="dots"></span><b>${esc(i.price)}</b>
    </div>`).join('') + '</div>';
  }

  function renderPricePage() {
    const tabs = $('#price-tabs');
    const body = $('#price-body');
    const search = $('#price-search');
    if (!tabs || !body) return;

    const state = { cat: DATA.priceCategories[0].id, q: '' };

    const paint = () => {
      const q = state.q.trim().toLowerCase();
      let html = '';
      let found = 0;
      DATA.priceCategories
        .filter((c) => q || c.id === state.cat)
        .forEach((c) => {
          const items = c.items.filter((i) => !q || i.name.toLowerCase().includes(q));
          if (!items.length) return;
          found += items.length;
          html += `<h3 style="font-size:18px;margin:26px 0 6px">${esc(c.title)}</h3>`;
          html += '<div class="price-card" style="border:0;padding:0">' + items.map((i) => `<div class="price-row">
            <span>${esc(i.name)}${i.note ? `<small>${esc(i.note)}</small>` : ''}</span>
            <span class="dots"></span><b>${esc(i.price)}</b>
          </div>`).join('') + '</div>';
        });
      body.innerHTML = found ? html : '<p class="price-empty">Ничего не нашли. Позвоните нам — подскажем по телефону.</p>';
    };

    tabs.innerHTML = DATA.priceCategories.map((c, i) =>
      `<button class="chip${i === 0 ? ' is-active' : ''}" data-cat="${c.id}" type="button">${esc(c.title)}</button>`
    ).join('');

    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.cat = btn.dataset.cat;
      $$('.chip', tabs).forEach((b) => b.classList.toggle('is-active', b === btn));
      if (search) search.value = '';
      state.q = '';
      paint();
    });

    if (search) search.addEventListener('input', () => {
      state.q = search.value;
      $$('.chip', tabs).forEach((b) => b.classList.toggle('is-active', !state.q && b.dataset.cat === state.cat));
      paint();
    });

    paint();
  }

  /* ---------- Форма записи ---------- */
  function renderBooking() {
    const form = $('#booking-form');
    if (!form) return;
    const c = DATA.clinic;
    const dirSelect = $('#field-direction', form);
    const docSelect = $('#field-doctor', form);

    const dirOptions = DATA.directions.map((d) => `<option>${esc(d.title)}</option>`).join('');
    const docOptions = DATA.doctors.map((d) => `<option>${esc(d.name)} — ${esc(d.role)}</option>`).join('');

    if (dirSelect) dirSelect.innerHTML = `<option value="">Выберите направление</option>${dirOptions}<option>Не знаю, нужна помощь</option>`;
    if (docSelect) docSelect.innerHTML = `<option value="">Любой свободный врач</option>${docOptions}`;

    const dateInput = $('#field-date', form);
    if (dateInput) {
      const today = new Date().toISOString().slice(0, 10);
      dateInput.min = today;
    }

    const setOrder = (text) => {
      lastOrder = text;
      if (docSelect) {
        const match = [...docSelect.options].find((o) => text.includes(o.textContent.split(' — ')[0]));
        if (match) docSelect.value = match.value;
      }
      if (dirSelect) {
        const match = [...dirSelect.options].find((o) => o.value && text.includes(o.value));
        if (match) dirSelect.value = match.value;
      }
    };
    $$('[data-book]').forEach((el) => el.addEventListener('click', () => setOrder(el.dataset.book)));

    $$('input, select, textarea', form).forEach((el) => {
      el.addEventListener('input', () => el.closest('.field')?.classList.remove('has-error'));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name') || '').trim();
      const phone = (data.get('phone') || '').trim();
      const consent = form.querySelector('[name="consent"]');
      let ok = true;

      const fail = (field) => { form.querySelector(`[name="${field}"]`)?.closest('.field')?.classList.add('has-error'); ok = false; };
      if (name.length < 2) fail('name');
      if (phone.replace(/\D/g, '').length < 10) fail('phone');
      if (consent && !consent.checked) {
        consent.closest('.consent')?.classList.add('has-error');
        ok = false;
      }
      if (!ok) return;

      const lines = [
        'Заявка на консультацию',
        'Имя: ' + name,
        'Телефон: ' + phone,
        'Направление: ' + (data.get('direction') || 'не выбрано'),
        'Врач: ' + (data.get('doctor') || 'любой'),
        'Удобная дата: ' + (data.get('date') || 'любая'),
        'Комментарий: ' + ((data.get('comment') || '').trim() || '—'),
        '',
        'Сайт: ' + c.name + ', ' + c.address
      ];
      lastOrder = lines.join('\n');

      const url = 'https://t.me/' + encodeURIComponent(c.telegram) + '?text=' + encodeURIComponent(lastOrder);
      window.open(url, '_blank', 'noopener');

      form.hidden = true;
      const success = $('#form-success');
      if (success) success.classList.add('is-visible');
    });

    const copyBtn = $('#copy-order');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(lastOrder);
          copyBtn.textContent = 'Заявка скопирована';
        } catch {
          copyBtn.textContent = 'Скопируйте текст из чата';
        }
      });
    }

    const againBtn = $('#open-tg-again');
    if (againBtn) {
      againBtn.addEventListener('click', () => {
        window.open('https://t.me/' + encodeURIComponent(DATA.clinic.telegram), '_blank', 'noopener');
      });
    }
  }

  /* ---------- Страница врачей: контакты врача ---------- */
  function renderMisc() {
    const note = $('#demo-note');
    if (note) note.textContent = DATA.clinic.demoNote;
    $$('[data-tg-nick]').forEach((el) => { el.textContent = '@' + DATA.clinic.telegram; });
  }

  /* ---------- Общее поведение ---------- */
  function initChrome() {
    const header = $('.site-header');
    const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const toggle = $('.nav-toggle');
    const nav = $('.nav');
    if (toggle && nav) {
      toggle.addEventListener('click', () => {
        const open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(open));
      });
      $$('a', nav).forEach((a) => a.addEventListener('click', () => {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }));
    }

    const path = location.pathname.split('/').pop() || 'index.html';
    $$('.nav a').forEach((a) => {
      const href = a.getAttribute('href') || '';
      if (href === path || (path === '' && href === 'index.html')) a.setAttribute('aria-current', 'page');
    });
  }

  function init() {
    initChrome();
    loadData()
      .then(() => {
        renderContacts(DATA.clinic);
        renderMisc();
        renderDirections();
        renderCases();
        renderDoctors();
        renderReviews();
        renderPricePreview();
        renderPricePage();
        renderBooking();
        scrollReveal();
      })
      .catch((err) => {
        console.error(err);
        $$('.reveal').forEach((el) => el.classList.add('is-in'));
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
