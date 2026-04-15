// ===== PREMIUM MOBILE ENHANCEMENTS =====

// Mobile touch support for service cards
if (window.matchMedia?.('(hover: none) and (pointer: coarse)')?.matches) {
  qsa('.service-card').forEach(card => {
    card.addEventListener('touchstart', () => card.classList.add('hovered'), { passive: true });
    card.addEventListener('touchend', () => card.classList.remove('hovered'), { passive: true });
  });
  
  qsa('.blog-card').forEach(card => {
    card.addEventListener('touchstart', () => {
      const img = qs('.blog-img', card);
      if (img) img.classList.add('zoomed');
    }, { passive: true });
    card.addEventListener('touchend', () => {
      const img = qs('.blog-img', card);
      if (img) img.classList.remove('zoomed');
    }, { passive: true });
  });
}

// Smooth scroll on navigation links (mobile-optimized)
qsa('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    const navLinks = qs('#navLinks');
    const navToggle = qs('#navToggle');
    if (navLinks) navLinks.classList.remove('open');
    if (navToggle) navToggle.classList.remove('open');
  });
});

// Enhanced scroll performance (throttled)
let scrollTimeout;
const throttledScroll = () => {
  if (scrollTimeout) return;
  scrollTimeout = setTimeout(() => {
    const progress = qs('#scroll-progress');
    const navbar = qs('#navbar');
    if (progress) {
      const max = document.body.scrollHeight - innerHeight;
      const pct = max > 0 ? (scrollY / max) * 100 : 0;
      progress.style.width = pct + '%';
    }
    if (navbar) navbar.classList.toggle('shrink', scrollY > 24);
    scrollTimeout = null;
  }, 16); // ~60fps
};
window.addEventListener('scroll', throttledScroll, { passive: true });

// Mobile-friendly parallax (less intensive)
const heroBg = qs('.hero-bg');
if (heroBg && window.matchMedia?.('(prefers-reduced-motion: no-preference)')?.matches) {
  let rafId;
  const updateParallax = () => {
    const offset = scrollY * 0.08; // Reduced from 0.15 for mobile
    heroBg.style.transform = `translateY(${offset}px) scale(1.04)`;
  };
  
  window.addEventListener('scroll', () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(updateParallax);
  }, { passive: true });
}

// Touch-friendly carousel (prevents accidental scrolls)
qsa('.carousel-track, .testimonial-track').forEach(track => {
  let startX, startY, isScrolling;
  
  track.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    isScrolling = null;
    track.style.scrollBehavior = 'auto';
  }, { passive: true });
  
  track.addEventListener('touchmove', (e) => {
    if (isScrolling === null) {
      const dx = Math.abs(e.touches[0].clientX - startX);
      const dy = Math.abs(e.touches[0].clientY - startY);
      isScrolling = dy > dx;
    }
  }, { passive: true });
  
  track.addEventListener('touchend', () => {
    track.style.scrollBehavior = 'smooth';
  }, { passive: true });
});

// Premium button press feedback (mobile)
qsa('.btn').forEach(btn => {
  btn.addEventListener('touchstart', () => {
    btn.style.transform = 'scale(0.98)';
  }, { passive: true });
  
  btn.addEventListener('touchend', () => {
    btn.style.transform = '';
  }, { passive: true });
});

// Mobile-optimized form interactions
qsa('.form-group input, .form-group textarea').forEach(input => {
  input.addEventListener('focus', function() {
    this.closest('.form-group')?.classList.add('focused');
  });
  
  input.addEventListener('blur', function() {
    if (!this.value.trim()) {
      this.closest('.form-group')?.classList.remove('focused');
    }
  });
});

// Prevent layout shift on mobile
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', () => {
    document.documentElement.style.setProperty('--viewport-height', `${window.visualViewport.height}px`);
  });
}

// Optimize animations based on device
const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
if (prefersReduced) {
  document.documentElement.style.setProperty('--transition', '0.05s ease');
}

console.log('Premium mobile enhancements loaded ✓');
