/* ============================================================
   COFFEE ON THE GO — script.js
   All interactive features: loader, navbar, scroll animations,
   menu tabs, gallery lightbox, testimonial slider,
   form validation, back-to-top, parallax
   ============================================================ */

'use strict';

/* ── 1. LOADER ────────────────────────────────────────────── */
const loader = document.getElementById('loader');

window.addEventListener('load', () => {
  setTimeout(() => {
    loader.classList.add('hidden');
    document.body.style.overflow = '';
    // Trigger hero fade-ups after load
    initHeroAnimations();
  }, 1200);
});

document.body.style.overflow = 'hidden';

function initHeroAnimations() {
  const fadeEls = document.querySelectorAll('.hero .fade-up');
  fadeEls.forEach((el, i) => {
    setTimeout(() => {
      el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, i * 160);
  });
}


/* ── 2. NAVBAR ────────────────────────────────────────────── */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobileMenu= document.getElementById('mobileMenu');
const mobLinks  = document.querySelectorAll('.mob-link');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
  handleBackToTop();
  highlightNav();
});

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});

mobLinks.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
  });
});

/* Active nav highlight */
function highlightNav() {
  const sections  = document.querySelectorAll('section[id], div[id]');
  const navLinks  = document.querySelectorAll('.nav-link');
  const scrollPos = window.scrollY + 120;

  sections.forEach(sec => {
    if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
      navLinks.forEach(l => {
        l.classList.toggle('active', l.getAttribute('href') === '#' + sec.id);
      });
    }
  });
}


/* ── 3. PARALLAX HERO ─────────────────────────────────────── */
const heroBg = document.getElementById('heroBg');

function handleParallax() {
  const scrolled = window.scrollY;
  if (heroBg && scrolled < window.innerHeight) {
    heroBg.style.transform = `translateY(${scrolled * 0.35}px)`;
  }
}

window.addEventListener('scroll', handleParallax, { passive: true });


/* ── 4. SCROLL REVEAL ─────────────────────────────────────── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


/* ── 5. MENU TABS ─────────────────────────────────────────── */
const tabBtns    = document.querySelectorAll('.tab-btn');
const menuCards  = document.querySelectorAll('.menu-card');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;

    tabBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    menuCards.forEach(card => {
      if (card.dataset.category === tab) {
        card.style.display = 'block';
        // Re-trigger reveal animation
        card.classList.remove('visible');
        setTimeout(() => card.classList.add('visible'), 30);
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// Ensure default "drinks" cards are visible after load
setTimeout(() => {
  document.querySelectorAll('.menu-card[data-category="drinks"]').forEach(c => {
    c.classList.add('visible');
  });
}, 400);


/* ── 6. GALLERY LIGHTBOX ──────────────────────────────────── */
const galleryItems  = document.querySelectorAll('.gallery-item');
const lightbox      = document.getElementById('lightbox');
const lightboxImg   = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev  = document.getElementById('lightboxPrev');
const lightboxNext  = document.getElementById('lightboxNext');

let currentLightboxIndex = 0;
const galleryData = Array.from(galleryItems).map(item => ({
  src: item.dataset.src,
  alt: item.querySelector('img').alt,
}));

function openLightbox(index) {
  currentLightboxIndex = index;
  lightboxImg.src = galleryData[index].src;
  lightboxImg.alt = galleryData[index].alt;
  lightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('active');
  document.body.style.overflow = '';
}

function shiftLightbox(dir) {
  currentLightboxIndex = (currentLightboxIndex + dir + galleryData.length) % galleryData.length;
  lightboxImg.style.opacity = '0';
  setTimeout(() => {
    lightboxImg.src = galleryData[currentLightboxIndex].src;
    lightboxImg.alt = galleryData[currentLightboxIndex].alt;
    lightboxImg.style.opacity = '1';
  }, 180);
}

lightboxImg.style.transition = 'opacity 0.2s ease';

galleryItems.forEach((item, i) => {
  item.addEventListener('click', () => openLightbox(i));
  item.addEventListener('keydown', e => { if (e.key === 'Enter') openLightbox(i); });
  item.setAttribute('tabindex', '0');
});

lightboxClose.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click',  () => shiftLightbox(-1));
lightboxNext.addEventListener('click',  () => shiftLightbox(1));

lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('active')) return;
  if (e.key === 'Escape')      closeLightbox();
  if (e.key === 'ArrowLeft')   shiftLightbox(-1);
  if (e.key === 'ArrowRight')  shiftLightbox(1);
});


/* ── 7. TESTIMONIAL SLIDER ────────────────────────────────── */
const sliderTrack = document.getElementById('sliderTrack');
const dotsWrap    = document.getElementById('sliderDots');
const prevBtn     = document.getElementById('prevBtn');
const nextBtn     = document.getElementById('nextBtn');

const cards       = sliderTrack.querySelectorAll('.testimonial-card');
let  currentSlide = 0;
let  autoSlide;

/* How many cards visible at once depends on viewport */
function visibleCount() {
  if (window.innerWidth < 480)  return 1;
  if (window.innerWidth < 900)  return 1;
  return 3;
}

const totalSlides = cards.length;

/* Build dots */
function buildDots() {
  dotsWrap.innerHTML = '';
  const count = totalSlides - visibleCount() + 1;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsWrap.appendChild(dot);
  }
}

function goToSlide(index) {
  const count = totalSlides - visibleCount() + 1;
  currentSlide = Math.max(0, Math.min(index, count - 1));

  // Card width + gap
  const cardWidth = cards[0].offsetWidth + 24;
  sliderTrack.style.transform = `translateX(-${currentSlide * cardWidth}px)`;

  dotsWrap.querySelectorAll('.dot').forEach((d, i) => {
    d.classList.toggle('active', i === currentSlide);
  });
}

function nextSlide() {
  const count = totalSlides - visibleCount() + 1;
  goToSlide((currentSlide + 1) % count);
}
function prevSlide() {
  const count = totalSlides - visibleCount() + 1;
  goToSlide((currentSlide - 1 + count) % count);
}

function startAutoSlide() {
  autoSlide = setInterval(nextSlide, 4000);
}
function stopAutoSlide() {
  clearInterval(autoSlide);
}

prevBtn.addEventListener('click', () => { stopAutoSlide(); prevSlide(); startAutoSlide(); });
nextBtn.addEventListener('click', () => { stopAutoSlide(); nextSlide(); startAutoSlide(); });

/* Touch/swipe support */
let touchStartX = 0;
sliderTrack.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
sliderTrack.addEventListener('touchend',   e => {
  const delta = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(delta) > 40) delta > 0 ? nextSlide() : prevSlide();
});

buildDots();
startAutoSlide();
window.addEventListener('resize', () => { buildDots(); goToSlide(0); });


/* ── 8. BACK TO TOP ───────────────────────────────────────── */
const backToTopBtn = document.getElementById('backToTop');

function handleBackToTop() {
  backToTopBtn.classList.toggle('visible', window.scrollY > 400);
}

backToTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ── 9. FORM VALIDATION ───────────────────────────────────── */
const contactForm = document.getElementById('contactForm');

function setError(input, errorId, msg) {
  input.classList.toggle('error', !!msg);
  document.getElementById(errorId).textContent = msg || '';
  return !!msg;
}

contactForm.addEventListener('submit', e => {
  e.preventDefault();
  const name    = document.getElementById('name');
  const email   = document.getElementById('email');
  const message = document.getElementById('message');
  let hasError  = false;

  hasError |= setError(name,    'nameError',  name.value.trim().length < 2    ? 'Please enter your name.'         : '');
  hasError |= setError(email,   'emailError', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? 'Please enter a valid email.' : '');
  hasError |= setError(message, 'msgError',   message.value.trim().length < 10 ? 'Message must be at least 10 characters.' : '');

  if (!hasError) {
    const btn     = contactForm.querySelector('button[type="submit"]');
    const success = document.getElementById('formSuccess');
    btn.disabled  = true;
    btn.textContent = 'Sending…';
    setTimeout(() => {
      contactForm.reset();
      btn.disabled    = false;
      btn.textContent = 'Send Message →';
      success.style.display = 'block';
      setTimeout(() => { success.style.display = 'none'; }, 4000);
    }, 1000);
  }
});

/* Clear errors on input */
['name','email','message'].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener('input', () => {
    el.classList.remove('error');
    document.getElementById(id === 'message' ? 'msgError' : id + 'Error').textContent = '';
  });
});


/* ── 10. ADD TO CART MICRO-INTERACTION ────────────────────── */
document.querySelectorAll('.btn-add').forEach(btn => {
  btn.addEventListener('click', function () {
    const orig = this.textContent;
    this.textContent = '✓';
    this.style.background = 'linear-gradient(135deg, #2d7a3a, #4caf62)';
    setTimeout(() => {
      this.textContent = orig;
      this.style.background = '';
    }, 900);
  });
});


/* ── 11. SMOOTH SCROLL FOR ALL ANCHOR LINKS ───────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top    = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* ── 12. BUTTON RIPPLE EFFECT ─────────────────────────────── */
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', function (e) {
    const rect   = this.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position:absolute;
      width:8px; height:8px;
      border-radius:50%;
      background:rgba(255,255,255,0.35);
      pointer-events:none;
      left:${e.clientX - rect.left - 4}px;
      top:${e.clientY - rect.top - 4}px;
      transform:scale(0);
      animation:rippleAnim 0.55s ease-out forwards;
    `;
    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

/* Inject ripple keyframes once */
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
  @keyframes rippleAnim {
    to { transform: scale(28); opacity: 0; }
  }
`;
document.head.appendChild(rippleStyle);
