// main.js | Mukti | Premium Interactions

const qs = (s, ctx=document) => ctx.querySelector(s);
const qsa = (s, ctx=document) => Array.from(ctx.querySelectorAll(s));

// Preloader
window.addEventListener('load', () => {
  const pre = qs('#preloader');
  if (!pre) return;
  pre.style.opacity = '0';
  setTimeout(() => pre.style.display = 'none', 700);
});

// Scroll progress
const progress = qs('#scroll-progress');
const setProgress = () => {
  if (!progress) return;
  const max = document.body.scrollHeight - innerHeight;
  const pct = max > 0 ? (scrollY / max) * 100 : 0;
  progress.style.width = pct + '%';
};
window.addEventListener('scroll', setProgress);

// Navbar shrink
const navbar = qs('#navbar');
window.addEventListener('scroll', () => {
  if (!navbar) return;
  navbar.classList.toggle('shrink', scrollY > 24);
});

// Mobile nav
const navToggle = qs('#navToggle');
const navLinks = qs('#navLinks');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    navToggle.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
    }
  });
}

// Reveal on scroll
const observer = new IntersectionObserver((entries, obs) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      obs.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });
qsa('.reveal').forEach((el, i) => {
  el.style.transitionDelay = el.style.getPropertyValue('--delay') || `${i * 0.06}s`;
  observer.observe(el);
});

// Hero parallax
const heroBg = qs('.hero-bg');
if (heroBg) {
  window.addEventListener('scroll', () => {
    const offset = scrollY * 0.15;
    heroBg.style.transform = `translateY(${offset}px) scale(1.06)`;
  });
}

// Testimonials: calm, subtle carousel drift
const track = qs('#testimonialSlider');
if (track) {
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if (!prefersReduced) {
    let dir = 1;
    let paused = false;
    const end = () => Math.max(0, track.scrollWidth - track.clientWidth);
    const stepPx = 220; // subtle, not aggressive
    const intervalMs = 4200;

    const tick = () => {
      if (paused) return;
      const max = end();
      if (max <= 0) return;

      // Reverse at edges to keep motion continuous.
      const next = track.scrollLeft + dir * stepPx;
      if (next >= max) dir = -1;
      if (next <= 0) dir = 1;

      const clamped = Math.max(0, Math.min(max, track.scrollLeft + dir * stepPx));
      track.scrollTo({ left: clamped, behavior: 'smooth' });
    };

    const timer = setInterval(tick, intervalMs);
    track.addEventListener('mouseenter', () => { paused = true; });
    track.addEventListener('mouseleave', () => { paused = false; });
    document.addEventListener('visibilitychange', () => {
      paused = document.hidden;
      if (!paused) tick();
    });
  }
}

// Services hover lift
qsa('.service-card').forEach(card => {
  card.addEventListener('mouseenter', () => card.classList.add('hovered'));
  card.addEventListener('mouseleave', () => card.classList.remove('hovered'));
});

// Premium micro-interactions (tilt + gradient lighting)
const tiltTargets = qsa('.service-card, .highlight');
const enableTilt = window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches;
if (tiltTargets.length && enableTilt) {
  tiltTargets.forEach(el => {
    let raf = 0;
    let pending = null;

    const reset = () => {
      el.style.setProperty('--tiltX', '0deg');
      el.style.setProperty('--tiltY', '0deg');
      el.style.setProperty('--mx', '50%');
      el.style.setProperty('--my', '10%');
    };

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width; // 0..1
      const py = (e.clientY - rect.top) / rect.height; // 0..1

      const dx = (px - 0.5); // -0.5..0.5
      const dy = (py - 0.5);

      // Keep motion subtle and premium.
      const tiltY = dx * 10;  // rotateY
      const tiltX = -dy * 7;  // rotateX

      pending = {
        tiltX: `${tiltX.toFixed(2)}deg`,
        tiltY: `${tiltY.toFixed(2)}deg`,
        mx: `${(px * 100).toFixed(1)}%`,
        my: `${(py * 100).toFixed(1)}%`
      };

      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!pending) return;
        el.style.setProperty('--tiltX', pending.tiltX);
        el.style.setProperty('--tiltY', pending.tiltY);
        el.style.setProperty('--mx', pending.mx);
        el.style.setProperty('--my', pending.my);
        pending = null;
      });
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', () => {
      pending = null;
      reset();
    });
    // For keyboard users, ensure transforms don't linger.
    el.addEventListener('blur', reset);
  });
}

// Blog zoom
qsa('.blog-card').forEach(card => {
  const img = qs('.blog-img', card);
  if (!img) return;
  card.addEventListener('mouseenter', () => img.classList.add('zoomed'));
  card.addEventListener('mouseleave', () => img.classList.remove('zoomed'));
});

// Contact form
const form = qs('#contactForm');
if (form) {
  const inputs = qsa('input, textarea', form);
  const setFocusState = (input, active) => {
    const wrap = input.closest('.form-group');
    if (!wrap) return;
    wrap.classList.toggle('focused', active || !!input.value);
    wrap.classList.remove('error');
  };
  inputs.forEach(input => {
    setFocusState(input, false);
    input.addEventListener('focus', () => setFocusState(input, true));
    input.addEventListener('blur', () => setFocusState(input, false));
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    inputs.forEach(input => {
      const wrap = input.closest('.form-group');
      if (!input.value.trim()) { valid = false; wrap?.classList.add('error'); }
    });
    const email = qs('input[type="email"]', form);
    if (email && !/^\S+@\S+\.\S+$/.test(email.value)) { valid = false; email.closest('.form-group')?.classList.add('error'); }
    const phone = qs('input[type="tel"]', form);
    if (phone && !/^\+?[0-9]{7,15}$/.test(phone.value)) { valid = false; phone.closest('.form-group')?.classList.add('error'); }
    const msg = qs('#formMessage');
    if (!msg) return;
    if (valid) {
      msg.textContent = 'Thank you. Our care team will reach out shortly.';
      msg.className = 'success';
      form.reset();
      inputs.forEach(input => setFocusState(input, false));
    } else {
      msg.textContent = 'Please complete all fields correctly.';
      msg.className = 'error';
    }
  });
}

// Ripple
qsa('.ripple').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const span = document.createElement('span');
    span.className = 'ripple-effect';
    const rect = btn.getBoundingClientRect();
    span.style.left = `${e.clientX - rect.left}px`;
    span.style.top = `${e.clientY - rect.top}px`;
    btn.appendChild(span);
    setTimeout(() => span.remove(), 650);
  });
});

// Page transitions
qsa('a[href]').forEach(link => {
  const sameHost = link.hostname === location.hostname;
  const isAnchor = link.hash && link.pathname === location.pathname;
  if (!sameHost || isAnchor || link.target === '_blank' || link.dataset.noTransition === 'true') return;
  link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    document.body.classList.add('fade-out');
    setTimeout(() => { location.href = link.href; }, 320);
  });
});

setProgress();

// Fade-in on first paint
window.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('fade-in');
});

const slides = document.querySelectorAll('.slide');
const next = document.querySelector('.next');
const prev = document.querySelector('.prev');

let index = 0;

function showSlide(i) {
  slides.forEach(slide => slide.classList.remove('active'));
  slides[i].classList.add('active');
}

function nextSlide() {
  index = (index + 1) % slides.length;
  showSlide(index);
}

function prevSlide() {
  index = (index - 1 + slides.length) % slides.length;
  showSlide(index);
}

setInterval(nextSlide, 4000);

next.addEventListener('click', nextSlide);
prev.addEventListener('click', prevSlide);

// Wait for the DOM to fully load
document.addEventListener('DOMContentLoaded', () => {
    let currentIndex = 0;
    const slides = document.querySelectorAll('.banner-img');
    
    // Debug check: Open your browser console (F12) to see if this prints '3'
    console.log("Total images found:", slides.length);

    window.moveSlide = function(direction) {
        if (slides.length === 0) return;

        // Remove active class from current
        slides[currentIndex].classList.remove('active');

        // Logic to cycle: (0 + 1) % 3 = 1 | (2 + 1) % 3 = 0
        currentIndex = (currentIndex + direction + slides.length) % slides.length;

        // Add active class to new
        slides[currentIndex].classList.add('active');
        
        console.log("Switched to image index:", currentIndex);
    };
});

let isMoving = false; // Track if an animation is in progress

window.moveSlide = function(direction) {
    if (isMoving) return; // Ignore clicks if we are already moving
    
    isMoving = true;
    
    // ... your existing logic to change classes ...
    slides[currentIndex].classList.remove('active');
    currentIndex = (currentIndex + direction + slides.length) % slides.length;
    slides[currentIndex].classList.add('active');

    // Set a timeout to match your CSS transition speed (1200ms = 1.2s)
    setTimeout(() => {
        isMoving = false;
    }, 1200); 
};

const card = document.querySelector('.glass-card');

card.addEventListener('mousemove', (e) => {
    const { offsetWidth: width, offsetHeight: height } = card;
    const { offsetX: x, offsetY: y } = e;
    
    // Calculate rotation (-10 to 10 degrees)
    const xRotation = ((y / height) - 0.5) * 20;
    const yRotation = ((x / width) - 0.5) * -20;
    
    card.style.transform = `perspective(1000px) rotateX(${xRotation}deg) rotateY(${yRotation}deg) scale3d(1.02, 1.02, 1.02)`;
});

card.addEventListener('mouseleave', () => {
    card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
});


document.addEventListener('DOMContentLoaded', () => {
    const observerOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add a small delay based on the inline style --delay
                const delay = entry.target.style.getPropertyValue('--delay') || '0s';
                setTimeout(() => {
                    entry.target.classList.add('is-visible');
                }, parseFloat(delay) * 1000);
                
                // Once visible, stop observing this element
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Target all reveal elements
    const elements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    elements.forEach(el => observer.observe(el));
});


const dots = document.querySelectorAll('.dot');
const left = document.querySelector('.arrow.left');
const right = document.querySelector('.arrow.right');


const total = dots.length;

function updateSlider() {
  slides.style.transform = `translateX(-${index * 100}%)`;

  dots.forEach(d => d.classList.remove('active'));
  dots[index].classList.add('active');
}

/* DOT CLICK */
dots.forEach(dot => {
  dot.addEventListener('click', () => {
    index = parseInt(dot.dataset.index);
    updateSlider();
  });
});

/* RIGHT */
right.addEventListener('click', () => {
  index = (index + 1) % total;
  updateSlider();
});

/* LEFT */
left.addEventListener('click', () => {
  index = (index - 1 + total) % total;
  updateSlider();
});

/* AUTO SLIDE */
setInterval(() => {
  index = (index + 1) % total;
  if (typeof updateSlider === 'function') updateSlider();
}, 5000);

/* --- Infinite Services Carousel --- */
document.addEventListener('DOMContentLoaded', () => {
  const carouselTrack = document.querySelector('.carousel-track');
  if (carouselTrack) {
    const cards = Array.from(carouselTrack.children);
    const cardCount = cards.length;
    
    // Set CSS variable for animation calculation
    document.documentElement.style.setProperty('--card-count', cardCount);
    
    // Clone cards for seamless loop
    cards.forEach(card => {
      const clone = card.cloneNode(true);
      carouselTrack.appendChild(clone);
    });
  }
});