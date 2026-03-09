/**
 * VoltX Landing Page — script.js
 * Interactions: Sticky nav, mobile menu, smooth scroll,
 * IntersectionObserver reveals, testimonial slider,
 * counter animation, pricing toggle, CTA form validation,
 * animated charge bar, scroll spy.
 */
'use strict';

/* ── 1. STICKY NAV ── */
(function () {
  const header = document.getElementById('site-header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 60);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ── 2. MOBILE MENU ── */
(function () {
  const btn   = document.getElementById('hamburger-btn');
  const links = document.getElementById('nav-links');
  if (!btn || !links) return;
  const open  = () => { links.classList.add('nav--open');    btn.setAttribute('aria-expanded','true'); };
  const close = () => { links.classList.remove('nav--open'); btn.setAttribute('aria-expanded','false'); };
  btn.addEventListener('click', () => btn.getAttribute('aria-expanded') === 'true' ? close() : open());
  links.querySelectorAll('.nav__link').forEach(l => l.addEventListener('click', close));
  document.addEventListener('keydown', e => e.key === 'Escape' && close());
})();

/* ── 3. SMOOTH SCROLL ── */
(function () {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      const navH = document.getElementById('site-header')?.offsetHeight ?? 72;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - navH - 12, behavior: 'smooth' });
    });
  });
})();

/* ── 4. SCROLL REVEAL WITH STAGGER ── */
(function () {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const pIdx = new WeakMap();
  els.forEach(el => {
    const p = el.parentElement;
    if (!pIdx.has(p)) pIdx.set(p, 0);
    const i = pIdx.get(p);
    el.style.transitionDelay = `${Math.min(i * 70, 350)}ms`;
    pIdx.set(p, i + 1);
  });
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => obs.observe(el));
})();

/* ── 5. TESTIMONIAL SLIDER ── */
(function () {
  const track   = document.getElementById('testimonials-track');
  const prevBtn = document.getElementById('slider-prev');
  const nextBtn = document.getElementById('slider-next');
  const dotsEl  = document.getElementById('slider-dots');
  if (!track) return;

  const cards = Array.from(track.querySelectorAll('.testimonial-card'));
  let current = 0, timer = null;

  const visible = () => window.innerWidth >= 768 ? 2 : 1;
  const maxIdx  = () => Math.max(0, cards.length - visible());

  const goTo = idx => {
    current = Math.max(0, Math.min(idx, maxIdx()));
    const gap = 24;
    const w   = track.offsetWidth / visible() + gap;
    track.style.transform = `translateX(-${current * w}px)`;
    dotsEl?.querySelectorAll('.slider-dot').forEach((d, i) => {
      d.classList.toggle('is-active', i === current);
      d.setAttribute('aria-selected', String(i === current));
    });
    if (prevBtn) prevBtn.disabled = current === 0;
    if (nextBtn) nextBtn.disabled = current >= maxIdx();
  };

  function buildDots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = '';
    for (let i = 0; i <= maxIdx(); i++) {
      const d = document.createElement('button');
      d.className = `slider-dot${i === current ? ' is-active' : ''}`;
      d.setAttribute('role','tab');
      d.setAttribute('aria-label', `Review ${i + 1}`);
      d.setAttribute('aria-selected', String(i === current));
      d.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(d);
    }
  }

  const start = () => { stop(); timer = setInterval(() => goTo(current >= maxIdx() ? 0 : current + 1), 5000); };
  const stop  = () => clearInterval(timer);

  prevBtn?.addEventListener('click', () => { goTo(current - 1); stop(); });
  nextBtn?.addEventListener('click', () => { goTo(current + 1); stop(); });
  track.addEventListener('mouseenter', stop);
  track.addEventListener('mouseleave', start);

  let tx = 0;
  track.addEventListener('touchstart', e => { tx = e.changedTouches[0].clientX; stop(); }, { passive:true });
  track.addEventListener('touchend',   e => {
    const d = tx - e.changedTouches[0].clientX;
    if (Math.abs(d) > 50) d > 0 ? goTo(current + 1) : goTo(current - 1);
    start();
  }, { passive:true });

  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { buildDots(); goTo(Math.min(current, maxIdx())); }, 200); });

  buildDots(); goTo(0); start();
})();

/* ── 6. COUNTER ANIMATION ── */
(function () {
  const nums = document.querySelectorAll('.stat-num[data-target]');
  if (!nums.length) return;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const animate = el => {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const dur = 1600, t0 = performance.now();
    const tick = now => {
      const p = Math.min((now - t0) / dur, 1);
      el.textContent = Math.round(easeOut(p) * target).toLocaleString();
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString();
    };
    requestAnimationFrame(tick);
  };
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { animate(e.target); obs.unobserve(e.target); } });
  }, { threshold: 0.5 });
  nums.forEach(el => obs.observe(el));
})();

/* ── 7. PRICING TOGGLE ── */
(function () {
  const monthly = document.getElementById('billing-monthly');
  const annual  = document.getElementById('billing-annual');
  const prices  = document.querySelectorAll('.price-amount');
  if (!monthly || !annual) return;

  const set = mode => {
    monthly.classList.toggle('toggle-btn--active', mode === 'monthly');
    annual.classList.toggle('toggle-btn--active',  mode === 'annual');
    monthly.setAttribute('aria-pressed', String(mode === 'monthly'));
    annual.setAttribute('aria-pressed',  String(mode === 'annual'));
    prices.forEach(el => {
      const val = el.getAttribute(`data-${mode}`);
      if (val === undefined) return;
      el.style.opacity = '0'; el.style.transform = 'scale(0.8)';
      setTimeout(() => {
        el.textContent = `$${val}`;
        el.style.opacity = '1'; el.style.transform = 'scale(1)';
      }, 130);
    });
  };

  monthly.addEventListener('click', () => set('monthly'));
  annual.addEventListener('click',  () => set('annual'));
  set('monthly');
})();

/* ── 8. CTA FORM VALIDATION ── */
(function () {
  const form  = document.getElementById('cta-form');
  const input = document.getElementById('cta-email');
  const msgEl = document.getElementById('cta-form-msg');
  const btn   = document.getElementById('cta-submit-btn');
  if (!form || !input || !msgEl) return;

  const re  = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const err = m => { input.classList.add('is-error'); input.setAttribute('aria-invalid','true'); msgEl.className='cta-form__msg is-error'; msgEl.textContent=m; };
  const ok  = m => { input.classList.remove('is-error'); input.removeAttribute('aria-invalid'); msgEl.className='cta-form__msg is-success'; msgEl.textContent=m; };
  const clr = () => { input.classList.remove('is-error'); input.removeAttribute('aria-invalid'); msgEl.textContent=''; msgEl.className='cta-form__msg'; };

  input.addEventListener('input', clr);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const email = input.value.trim();
    if (!email)       { err('Please enter your email.'); input.focus(); return; }
    if (!re.test(email)) { err('Enter a valid email (e.g. driver@example.com).'); input.focus(); return; }
    btn.disabled = true; btn.textContent = 'Connecting…';
    await new Promise(r => setTimeout(r, 1200));
    btn.disabled = false; btn.textContent = 'Join VoltX ⚡';
    ok(`⚡ You're in! Confirmation sent to ${email}.`);
    input.value = '';
  });
})();

/* ── 9. SCROLL SPY ── */
(function () {
  const links = document.querySelectorAll('.nav__link');
  const ids   = Array.from(links).map(l => l.getAttribute('href')?.replace('#','')).filter(Boolean);
  const sects = ids.map(id => document.getElementById(id)).filter(Boolean);
  if (!sects.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(l => l.classList.toggle('nav__link--active', l.getAttribute('href') === `#${e.target.id}`));
    });
  }, { rootMargin:'-30% 0px -60% 0px' });
  sects.forEach(s => obs.observe(s));
})();
