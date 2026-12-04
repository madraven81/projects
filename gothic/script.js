/* ELITEPLAST · Склеп Полимеров — сценарии мрачного сайта */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Пепел ---------- */
  const ash = $('#ash');
  if (ash && !reduced) {
    const frag = document.createDocumentFragment();
    const count = innerWidth < 640 ? 22 : 46;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      const size = rand(1.5, 4);
      p.style.cssText = `left:${rand(0, 100)}%;width:${size}px;height:${size}px;
        --dx:${rand(-80, 80)}px;animation-duration:${rand(9, 22)}s;
        animation-delay:${rand(-22, 0)}s;opacity:0;`;
      frag.appendChild(p);
    }
    ash.appendChild(frag);
  }

  /* ---------- 2. Мобильное меню ---------- */
  const burger = $('#burger'), nav = $('#nav');
  burger?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  nav?.addEventListener('click', e => {
    if (e.target.closest('a')) {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  /* ---------- 3. Модалки ---------- */
  const modal = $('#modal'), modalBody = $('#modalBody');
  let lastFocus = null;

  function openModal(tplId) {
    const tpl = document.getElementById(tplId);
    if (!tpl) return;
    lastFocus = document.activeElement;
    modalBody.replaceChildren(tpl.content.cloneNode(true));
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    (modalBody.querySelector('[data-close]') || modalBody.querySelector('button'))?.focus();
  }
  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastFocus?.focus?.();
  }
  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('[data-close]') || e.target.closest('#modalClose')) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    if (e.key === 'Tab' && modal.classList.contains('is-open')) {
      const f = $$('button, [href], input, select, textarea', modal).filter(el => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* Копирование промокода */
  modalBody.addEventListener('click', e => {
    const btn = e.target.closest('#promoCopy');
    if (!btn) return;
    const text = $('#promoCode')?.textContent || '';
    const done = () => { btn.textContent = 'Печать сохранена ✦'; setTimeout(() => (btn.textContent = 'Скопировать'), 2200); };
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      ta.remove();
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(done, () => { fallback(); done(); });
    } else { fallback(); done(); }
  });

  /* ---------- 4. Калькулятор вечности ---------- */
  const calc = {
    material: 'ПНД', years: 500, ilvl: 2,
    len: 6, depth: 1.4
  };
  const chips = $$('#calcMaterial .chip');
  chips.forEach(c => c.addEventListener('click', () => {
    chips.forEach(x => x.classList.remove('is-active'));
    c.classList.add('is-active');
    calc.material = c.dataset.name;
    calc.years = +c.dataset.years;
    calc.ilvl = +c.dataset.ilvl;
  }));
  const lenInput = $('#calcLen'), lenOut = $('#calcLenOut'), depth = $('#calcDepth');
  lenInput?.addEventListener('input', () => { lenOut.textContent = lenInput.value; calc.len = +lenInput.value; });
  depth?.addEventListener('change', () => { calc.depth = +depth.value; });

  // Клик по гербу не должен уводить со страницы (иначе ритуал прервётся)
  $('#crest')?.addEventListener('click', e => e.preventDefault());

  const epitaphs = [
    'Свидетели: три поколения архитекторов и один ворон.',
    'Археологи будущего примут ваш водопровод за акведук. Похвалят качество.',
    'Даже инквизиция признала бы сей субстрат невиновным: он не прогорел.',
    'По истечении срока душа субстрата переселится в пакет для мусора. Это реинкарнация.',
    'Сей пластик прочен, как клятва вампира, и вдвое теплее его рук.'
  ];

  function calcResult() {
    // Игровая «формула» — смысл в юморе, не в физике
    const base = calc.years / 100 * (0.5 + calc.len / 100) * calc.depth;
    const humanEras = 1 + rand(0, 0.6);                       // сколько человечеств успеет смениться
    const years = Math.round((base * humanEras * 30 + rand(0, 300)) / 100) * 100;

    let ilvl = calc.ilvl;
    if (calc.len > 80) ilvl += d20Roll();                      // гигантская труба обретает сознание
    const ilvlNames = ['неуязвим', 'хладный', 'полуживой', 'окован', 'проклят ползучим ржавым духом'];
    const lvlText = ilvl === calc.ilvl ? `уровень порчи — ${ilvlNames[ilvl]}` : `уровень порчи — ${ilvlNames[ilvl]} (змея длиной ${calc.len} м обрела разум)`;

    $('#calcVerdict').innerHTML =
      `Погружённый на ${calc.depth}${calc.depth === 1 ? ' аршин' : ' м'} ${calc.material}, ваш артефакт пролежит под землёй<br>` +
      `<strong>${years.toLocaleString('ru-RU')} лет</strong>` +
      `— ${(years / 40 / 1000).toFixed(1).replace('.', ',')} тыс. человеческих эр — после падения нынешней.<br>` +
      `<span style="font-size:.9em;color:var(--silver-dim)">${lvlText}</span>`;
    $('#calcEpitaph').textContent = 'Nb: ' + epitaphs[Math.floor(Math.random() * epitaphs.length)];

    const res = $('#calcResult');
    res.hidden = false;
    res.style.animation = 'none';
    void res.offsetWidth;
    res.style.animation = '';
    res.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  }
  // шуточный «Череповый бросок d20»
  function d20Roll() { return Math.ceil(rand(1, 20) / 7); }
  $('#calcBtn')?.addEventListener('click', calcResult);
  $('#calcAgain')?.addEventListener('click', calcResult);

  /* ---------- 5. Форма «Вызвать дух менеджера» ---------- */
  const form = $('#summonForm'), err = $('#formErr');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    err.hidden = true;
    const name = $('#mortalName').value.trim();
    const raven = $('#raven').value.trim();
    const plea = $('#plea').value.trim();
    const oath = $('#oath').checked;
    const contactOk = /^\+?[\d\s\-()]{7,}$/.test(raven) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raven);

    if (name.length < 2) return fail('Имя смертного слишком коротко. Духи не откликнутся на «Йо».');
    if (!contactOk) return fail('Ворон указан неверно. Допустимо лишь начертанье рога (телефон) или печати (@).');
    if (plea.length < 4) return fail('Суть прошения пуста. С чем идти к графу — с пустотой?');
    if (!oath) return fail('Без обета кровавый контракт не имеет силы. Поставьте отметку.');
    openModal('tplForm');
    form.reset();
  });
  function fail(msg) { err.textContent = msg; err.hidden = false; }

  /* ---------- 6. Web Audio: органный аккорд тьмы ---------- */
  let audioCtx = null;
  function organChord() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (_) { return; }

    const ctx = audioCtx;
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.value = 0.0;
    master.gain.linearRampToValueAtTime(0.22, now + 0.08);
    master.gain.exponentialRampToValueAtTime(0.0008, now + 5.5);
    master.connect(ctx.destination);

    // Простая «реверберация» — импульс из шума
    const conv = ctx.createConvolver();
    const dur = 3.2, sr = ctx.sampleRate, len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    conv.buffer = buf;
    const wet = ctx.createGain(); wet.gain.value = 0.55;
    master.connect(conv); conv.connect(wet); wet.connect(ctx.destination);

    // Dm — трагический минор: D3 F3 A3 + D4, с лёгкой детюнинг-расстройкой
    const freqs = [146.83, 174.61, 220.0, 293.66, 73.42];
    freqs.forEach((f, i) => {
      [0, -5].forEach(detune => {
        const osc = ctx.createOscillator();
        osc.type = i === 4 ? 'sine' : 'sawtooth';
        osc.frequency.value = f;
        osc.detune.value = detune;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 900 + i * 120;
        const g = ctx.createGain();
        g.gain.value = (i === 4 ? 0.5 : 0.16) / (1 + i * 0.1);
        osc.connect(lp); lp.connect(g); g.connect(master);
        osc.start(now + i * 0.04);
        osc.stop(now + 5.8);
      });
    });

    // удары колокола-предвестника
    setTimeout(() => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = 116.54;
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.2);
      o.connect(g); g.connect(master); o.start(); o.stop(ctx.currentTime + 2.3);
    }, 600);
  }

  /* ---------- 7. Стая мышей ---------- */
  function releaseBats() {
    const box = $('#bats');
    if (!box) return;
    box.replaceChildren();
    const n = 28;
    const W = innerWidth, H = innerHeight;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('div');
      el.className = 'bat';
      el.innerHTML = '<svg viewBox="0 0 100 40"><use href="#i-bat"/></svg>';
      // из левого нижнего угла и правого нижнего — стая разлетается по всей странице
      const fromLeft = i % 2 === 0;
      const startX = fromLeft ? rand(-60, 40) : rand(W - 40, W + 60);
      const startY = H + 30;
      const endX = rand(W * 0.05, W * 0.95);
      const endY = rand(-140, H * 0.55);
      const midX = (startX + endX) / 2 + rand(-140, 140);
      const midY = (startY + endY) / 2 + rand(-60, 60);
      const spin = rand(-360, 360);
      const dur = rand(2200, 4200);
      const delay = rand(0, 500);
      const scale = rand(0.35, 1.1);
      const flip = ((fromLeft && endX < startX) || (!fromLeft && endX > startX)) ? -1 : 1;

      const kf = [
        { transform: `translate(${startX}px, ${startY}px) rotate(0deg)`, opacity: 0 },
        { transform: `translate(${midX}px, ${midY}px) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${endX}px, ${endY}px) rotate(${spin}deg)`, opacity: 0.85 }
      ];
      el.style.scale = String(flip);
      el.style.setProperty('--s', scale);
      // элемент ставим в поток ДО запуска анимации: коммит стилей страхует от упрощения fill: both
      box.appendChild(el);
      el.animate(kf, { duration: dur, delay, easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'both' })
        // оставляем в DOM: после анимации элемент прозрачен и не мешает
        .finished.catch(() => {});
    }
  }

  /* ---------- 8. Ритуал ---------- */
  let ritualRunning = false;
  function startRitual() {
    if (ritualRunning) return;
    ritualRunning = true;
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    organChord();
    document.body.classList.add('ritual');
    releaseBats();
    setTimeout(() => {
      document.body.classList.remove('ritual');
      openModal('tplSecret');
      ritualRunning = false;
    }, 1050);
  }

  const crest = $('#crest');
  let clicks = 0, clickTimer = null;
  crest?.addEventListener('click', () => {
    clicks++;
    document.body.classList.add('armed');
    if (clicks === 1) {
      setTimeout(() => { if (clicks === 1) crest.setAttribute('title', 'Ещё…'); }, 900);
    }
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => { clicks = 0; }, 1600);
    if (clicks >= 3) {
      clicks = 0;
      clearTimeout(clickTimer);
      crest.blur();
      // отпускаем фокус с формы, чтобы клавиатурный ритуал не мешал вводу
      /* фокус с формы отпускается в начале startRitual */
      startRitual();
    }
  });

  // Клавиатура: ПВХ или GOTH
  let typed = '';
  const allowed = /^[а-яёa-z0-9]$/i;
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest('input, textarea, select')) return;
    if (!allowed.test(e.key) || e.key.length !== 1) { if (e.key === 'Backspace') typed = typed.slice(0, -1); return; }
    typed = (typed + e.key).slice(-8).toUpperCase();
    if (typed.endsWith('ПВХ') || typed.endsWith('GOTH')) {
      typed = '';
      startRitual();
    }
  });
})();
