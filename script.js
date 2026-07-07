 document.addEventListener('DOMContentLoaded', () => {

  /* ============ IN-MEMORY STATE (no localStorage per platform constraints) ============ */
  const state = { night: false };

  /* ============ TOP DATE ============ */
  const topDate = document.getElementById('topDate');
  const now = new Date();
  topDate.textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  document.getElementById('year').textContent = now.getFullYear();

  /* ============ MEDIA IMAGES (webp assets) ============ */
  const mediaImages = ['webp1.webp', 'webp2.webp', 'webp3.webp', 'webp4.webp', 'webp5.webp', 'webp6.webp', 'webp7.webp', 'webp8.webp', 'webp9.webp', 'webp10.webp'];
  document.querySelectorAll('.card-media, .side-media').forEach((container, index) => {
    if (container.querySelector('img')) return;
    const img = document.createElement('img');
    img.src = mediaImages[index % mediaImages.length];
    img.alt = '';
    img.loading = 'lazy';
    container.prepend(img);
  });

  /* ============ TYPEWRITER TAGLINE ============ */
  const tagline = document.getElementById('tagline');
  const taglineText = "Dispatches from every meridian, every morning.";
  let ti = 0;
  function typeTagline() {
    if (ti <= taglineText.length) {
      tagline.textContent = taglineText.slice(0, ti);
      ti++;
      setTimeout(typeTagline, 32);
    }
  }
  typeTagline();

  /* ============ NIGHT EDITION TOGGLE ============ */
  const editionToggle = document.getElementById('editionToggle');
  const editionLabel = editionToggle.querySelector('.edition-label');
  const editionIcon = editionToggle.querySelector('.edition-icon');
  editionToggle.addEventListener('click', () => {
    state.night = !state.night;
    document.body.classList.toggle('night', state.night);
    editionLabel.textContent = state.night ? 'Day Edition' : 'Night Edition';
    editionIcon.textContent = state.night ? '☀' : '☾';
  });

  /* ============ SEARCH OVERLAY ============ */
  const searchOverlay = document.getElementById('searchOverlay');
  const searchInput = document.getElementById('searchInput');
  document.getElementById('searchToggle').addEventListener('click', () => {
    searchOverlay.classList.add('open');
    setTimeout(() => searchInput.focus(), 300);
  });
  document.getElementById('searchClose').addEventListener('click', () => searchOverlay.classList.remove('open'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') searchOverlay.classList.remove('open'); });

  /* ============ MOBILE NAV ============ */
  const hamburger = document.getElementById('hamburger');
  const mainNav = document.getElementById('mainNav');
  hamburger.addEventListener('click', () => {
    mainNav.classList.toggle('open');
    hamburger.classList.toggle('active');
  });
  mainNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mainNav.classList.remove('open')));

  /* ============ READING PROGRESS BAR ============ */
  const progressFill = document.getElementById('progressFill');
  function updateProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressFill.style.width = pct + '%';
  }

  /* ============ TO-TOP BUTTON ============ */
  const toTop = document.getElementById('toTop');
  function updateToTop() {
    toTop.classList.toggle('show', window.scrollY > 600);
  }
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  window.addEventListener('scroll', () => {
    updateProgress();
    updateToTop();
  }, { passive: true });
  updateProgress();
  updateToTop();

  /* ============ REVEAL ON SCROLL ============ */
  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        // trigger trending bar fill when visible
        const bar = entry.target.querySelector('.t-bar span');
        if (bar) bar.classList.add('filled');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => io.observe(el));

  /* ============ WORLD CLOCKS (footer) ============ */
  const clockEls = document.querySelectorAll('.clock-time');
  function updateClocks() {
    const utc = Date.now() + (new Date().getTimezoneOffset() * 60000);
    clockEls.forEach(el => {
      const offset = parseFloat(el.dataset.offset);
      const t = new Date(utc + offset * 3600000);
      el.textContent = t.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    });
  }
  updateClocks();
  setInterval(updateClocks, 1000);

  /* ============ MARKET STRIP — gentle live-look fluctuation ============ */
  const marketVals = document.querySelectorAll('.m-val');
  function jiggleMarket() {
    marketVals.forEach(el => {
      const base = parseFloat(el.dataset.base);
      const drift = (Math.random() - 0.5) * (base * 0.004);
      const val = base + drift;
      el.textContent = val.toLocaleString('en-US', { minimumFractionDigits: base < 10 ? 3 : 2, maximumFractionDigits: base < 10 ? 3 : 2 });
      el.classList.remove('pulse');
      void el.offsetWidth;
      el.classList.add('pulse');
    });
  }
  setInterval(jiggleMarket, 3200);

  /* ============ QUOTE CAROUSEL (only present on some pages) ============ */
  const quoteCarousel = document.querySelector('.quote-carousel');
  const qPrevBtn = document.getElementById('qPrev');
  const qNextBtn = document.getElementById('qNext');
  const qDotsContainer = document.getElementById('qDots');
  if (quoteCarousel && qPrevBtn && qNextBtn && qDotsContainer) {
    const qSlides = document.querySelectorAll('.q-slide');
    let qIndex = 0;
    qSlides.forEach((_, i) => {
      const dot = document.createElement('span');
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => showQuote(i));
      qDotsContainer.appendChild(dot);
    });
    const qDots = qDotsContainer.querySelectorAll('span');
    function showQuote(i) {
      qSlides[qIndex].classList.remove('active');
      qDots[qIndex].classList.remove('active');
      qIndex = (i + qSlides.length) % qSlides.length;
      qSlides[qIndex].classList.add('active');
      qDots[qIndex].classList.add('active');
    }
    qSlides[0].classList.add('active');
    qPrevBtn.addEventListener('click', () => showQuote(qIndex - 1));
    qNextBtn.addEventListener('click', () => showQuote(qIndex + 1));
    let qAuto = setInterval(() => showQuote(qIndex + 1), 6000);
    quoteCarousel.addEventListener('mouseenter', () => clearInterval(qAuto));
    quoteCarousel.addEventListener('mouseleave', () => { qAuto = setInterval(() => showQuote(qIndex + 1), 6000); });
  }

  /* ============ NEWSLETTER FORM ============ */
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterNote = document.getElementById('newsletterNote');
  const newsletterEmail = document.getElementById('newsletterEmail');
  const newsletterError = document.getElementById('newsletterError');
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = newsletterEmail.value.trim();
    if (!emailRegex.test(email)) {
      if (newsletterError) {
        newsletterError.textContent = 'Please enter a valid email address, for example ashi@gmail.com';
        newsletterError.style.opacity = 1;
      }
      newsletterEmail.focus();
      return;
    }
    if (newsletterError) {
      newsletterError.textContent = '';
      newsletterError.style.opacity = 0;
    }
    if (newsletterNote) {
      newsletterNote.style.opacity = 0;
    }
    setTimeout(() => {
      if (newsletterNote) {
        newsletterNote.textContent = `Thanks — confirmation on its way to ${email}.`;
        newsletterNote.style.opacity = 1;
      }
      newsletterForm.reset();
    }, 250);
  });

  /* ============ SCROLLSPY ACTIVE NAV ============ */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const link = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
      if (!link) return;
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.style.color = '');
        link.style.color = 'var(--crimson)';
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => spy.observe(s));

});