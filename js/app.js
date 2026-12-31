/**
 * NextGen Softwares — Main Interactive Script
 */
(function () {
  'use strict';

  const cfg = window.NEXTGEN_CONFIG || {};
  const hasSupabase = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);

  // 1. Header scroll state
  const header = document.getElementById('site-header');
  const backToTop = document.getElementById('back-to-top');
  const onScroll = () => {
    const y = window.scrollY || 0;
    if (header) header.classList.toggle('scrolled', y > 20);
    if (backToTop) {
      backToTop.classList.toggle('opacity-0', y < 320);
      backToTop.classList.toggle('pointer-events-none', y < 320);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 2. Mobile menu drawer
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuOverlay = document.getElementById('mobile-menu-overlay');
  const closeMenuBtn = document.getElementById('mobile-menu-close');

  const setMenuOpen = (open) => {
    if (!mobileMenu || !menuOverlay) return;
    mobileMenu.classList.toggle('translate-x-full', !open);
    menuOverlay.classList.toggle('hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (menuBtn) menuBtn.addEventListener('click', () => setMenuOpen(true));
  if (closeMenuBtn) closeMenuBtn.addEventListener('click', () => setMenuOpen(false));
  if (menuOverlay) menuOverlay.addEventListener('click', () => setMenuOpen(false));
  document.querySelectorAll('#mobile-menu a').forEach((a) => {
    a.addEventListener('click', () => setMenuOpen(false));
  });

  // 3. Scroll Reveal (safe for tall sections and short viewports)
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  const revealInView = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    revealEls.forEach((el) => {
      if (el.classList.contains('revealed')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= vh + 40 && rect.bottom >= -40) {
        el.classList.add('revealed');
      }
    });
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '60px 0px 60px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
    window.addEventListener('scroll', revealInView, { passive: true });
    revealInView();
  } else {
    revealEls.forEach((el) => el.classList.add('revealed'));
  }

  // 4. Service & Portfolio Modal
  const modal = document.getElementById('detail-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalCategory = document.getElementById('modal-category');
  const modalBody = document.getElementById('modal-body');
  const modalCta = document.getElementById('modal-cta');
  const modalClose = document.getElementById('modal-close');

  const openModal = (title, category, body, serviceName) => {
    if (!modal) return;
    modalTitle.textContent = title;
    modalCategory.textContent = category;
    modalBody.textContent = body;
    if (modalCta && serviceName) {
      modalCta.onclick = () => {
        closeModal();
        const select = document.getElementById('query-service');
        if (select) select.value = serviceName;
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      };
    }
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  };

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  document.querySelectorAll('[data-modal-title]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(
        btn.getAttribute('data-modal-title') || '',
        btn.getAttribute('data-modal-category') || 'Details',
        btn.getAttribute('data-modal-body') || '',
        btn.getAttribute('data-service-select') || ''
      );
    });
  });

  document.querySelectorAll('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const select = document.getElementById('query-service');
      if (select) select.value = btn.getAttribute('data-select-service');
    });
  });

  // 5. Cookie Consent Toast
  const cookieToast = document.getElementById('cookie-toast');
  const cookieAccept = document.getElementById('cookie-accept');
  if (cookieToast && !localStorage.getItem('nextgen-cookie-ok')) {
    setTimeout(() => cookieToast.classList.remove('hidden'), 1200);
  }
  if (cookieAccept && cookieToast) {
    cookieAccept.addEventListener('click', () => {
      localStorage.setItem('nextgen-cookie-ok', '1');
      cookieToast.classList.add('hidden');
    });
  }

  // 6. Secure Query Form Submission & Project/Collab Tabs
  const form = document.getElementById('query-form');
  const statusEl = document.getElementById('query-status');
  const submitBtn = document.getElementById('query-submit');
  const tabProject = document.getElementById('tab-project');
  const tabCollab = document.getElementById('tab-collab');
  const serviceSelect = document.getElementById('query-service');
  const messageInput = document.getElementById('query-message');

  if (tabProject && tabCollab) {
    const setTab = (isCollab) => {
      tabProject.className = isCollab
        ? 'px-5 py-2 rounded-full text-xs font-semibold text-slate-600 hover:text-brand-600 transition'
        : 'px-5 py-2 rounded-full text-xs font-semibold bg-brand-600 text-white transition';
      tabCollab.className = isCollab
        ? 'px-5 py-2 rounded-full text-xs font-semibold bg-brand-600 text-white transition'
        : 'px-5 py-2 rounded-full text-xs font-semibold text-slate-600 hover:text-brand-600 transition';
      if (serviceSelect) {
        serviceSelect.value = isCollab ? 'Collaboration / Partnership' : 'Website Development';
      }
      if (messageInput) {
        messageInput.placeholder = isCollab
          ? 'Tell us about your collaboration idea, partnership, or agency/creator synergy...'
          : 'Tell us about your goals, timeline, and what you want to build...';
      }
    };
    tabProject.addEventListener('click', () => setTab(false));
    tabCollab.addEventListener('click', () => setTab(true));
  }

  const sanitize = (str) => String(str || '').trim().slice(0, 3000);

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const honeypot = document.getElementById('query-website')?.value;
      if (honeypot) return; // Bot trap

      const payload = {
        name: sanitize(document.getElementById('query-name')?.value),
        email: sanitize(document.getElementById('query-email')?.value),
        phone: sanitize(document.getElementById('query-phone')?.value),
        service: sanitize(document.getElementById('query-service')?.value) || 'General Inquiry',
        budget: sanitize(document.getElementById('query-budget')?.value) || 'Not specified',
        message: sanitize(document.getElementById('query-message')?.value),
        status: 'New'
      };

      if (payload.name.length < 2 || !payload.email.includes('@') || payload.message.length < 5) {
        statusEl.textContent = 'Please fill in your name, a valid email, and project details.';
        statusEl.className = 'mt-3 text-sm font-medium text-red-600';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      try {
        if (hasSupabase) {
          const res = await fetch(`${cfg.SUPABASE_URL}/rest/v1/queries`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey: cfg.SUPABASE_ANON_KEY,
              Authorization: `Bearer ${cfg.SUPABASE_ANON_KEY}`,
              Prefer: 'return=minimal'
            },
            body: JSON.stringify(payload)
          });
          if (!res.ok) throw new Error('Submission failed');
        } else {
          // Local demo storage fallback
          const existing = JSON.parse(localStorage.getItem('nextgen_demo_queries') || '[]');
          existing.unshift({
            id: 'local-' + Date.now(),
            ...payload,
            admin_notes: '',
            created_at: new Date().toISOString()
          });
          localStorage.setItem('nextgen_demo_queries', JSON.stringify(existing));
        }

        form.reset();
        statusEl.textContent = 'Thank you! Your query has been received. Our team will respond within 24 hours.';
        statusEl.className = 'mt-3 text-sm font-medium text-emerald-600';
      } catch (err) {
        statusEl.textContent = 'Unable to send right now. Please email us directly at ' + (cfg.COMPANY_EMAIL || 'shekapurepramod1223@gmail.com');
        statusEl.className = 'mt-3 text-sm font-medium text-red-600';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Inquiry →';
      }
    });
  }

  // 7. New Year 2027 Wishing Theme (Activates at exact 12:00:00 AM on 1 Jan 2027)
  const NY_START = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();
  const NY_END = new Date(2027, 0, 8, 0, 0, 0, 0).getTime(); // Active Jan 1 - Jan 7, 2027
  const PREVIEW_PARAM = new URLSearchParams(window.location.search).get('ny2027');

  const heroWishEl = document.getElementById('ny2027-hero-wish');
  const countdownPill = document.getElementById('ny2027-countdown-pill');
  const countdownTimer = document.getElementById('ny2027-countdown-timer');
  const navBadge = document.getElementById('ny2027-nav-badge');
  const controlsEl = document.getElementById('ny2027-controls');
  const toggleThemeBtn = document.getElementById('ny2027-toggle-btn');
  const fireworksBtn = document.getElementById('ny2027-fireworks-btn');
  const replayBtn = document.getElementById('ny2027-replay-btn');
  const copyrightYearEl = document.getElementById('copyright-year');
  const nyCanvas = document.getElementById('ny2027-canvas');

  let nyActive = false;
  let nyUserPaused = sessionStorage.getItem('nextgen-ny2027-paused') === '1';
  let nyBursted = false;
  let particles = [];
  let rafId = null;

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const launchFireworks = (burstCount = 5) => {
    if (!nyCanvas || prefersReducedMotion()) return;
    const ctx = nyCanvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    nyCanvas.width = Math.floor(w * dpr);
    nyCanvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = ['#fbbf24', '#f59e0b', '#818cf8', '#34d399', '#38bdf8', '#f472b6'];
    for (let b = 0; b < burstCount; b++) {
      const cx = w * (0.15 + Math.random() * 0.7);
      const cy = h * (0.14 + Math.random() * 0.36);
      const count = 34;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.8 + Math.random() * 4.4;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.012,
          radius: 1.8 + Math.random() * 2.2,
          color: palette[Math.floor(Math.random() * palette.length)]
        });
      }
    }

    if (!rafId) {
      const step = () => {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        particles = particles.filter((p) => p.alpha > 0.02);
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.055; // gentle gravity
          p.vx *= 0.988;
          p.alpha -= p.decay;
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (particles.length > 0) {
          rafId = requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
          rafId = null;
        }
      };
      rafId = requestAnimationFrame(step);
    }
  };

  const applyNewYearTheme = (enabled, shouldBurst) => {
    nyActive = enabled;
    document.documentElement.classList.toggle('theme-newyear-2027', enabled);
    if (heroWishEl) heroWishEl.classList.toggle('hidden', !enabled);
    if (navBadge) {
      navBadge.textContent = enabled ? '✨ 2027 Edition' : '';
      navBadge.classList.toggle('hidden', !enabled);
      navBadge.classList.toggle('xl:inline-flex', enabled);
    }
    if (toggleThemeBtn) {
      toggleThemeBtn.textContent = enabled ? 'Classic Theme' : '✨ 2027 Theme';
    }
    if (shouldBurst && enabled) {
      launchFireworks(6);
    }
  };

  const formatCountdown = (ms) => {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const days = Math.floor(totalSec / 86400);
    const hrs = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return days > 0
      ? `${days}d ${pad(hrs)}:${pad(mins)}:${pad(secs)}`
      : `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  };

  const tickNewYearClock = () => {
    const now = Date.now();
    if (copyrightYearEl) {
      const yr = now >= NY_START ? 2027 : new Date(now).getFullYear();
      copyrightYearEl.textContent = String(yr);
    }

    const forcedOn = PREVIEW_PARAM === '1' || PREVIEW_PARAM === 'preview';
    const forcedOff = PREVIEW_PARAM === '0';
    const inWindow = !forcedOff && (forcedOn || (now >= NY_START && now < NY_END));

    if (inWindow) {
      if (countdownPill) countdownPill.classList.add('hidden');
      if (controlsEl) controlsEl.classList.remove('hidden');

      if (!nyUserPaused && !nyActive) {
        const triggerCelebration = !nyBursted;
        nyBursted = true;
        applyNewYearTheme(true, triggerCelebration);
      } else if (nyUserPaused && nyActive) {
        applyNewYearTheme(false, false);
      }
      return true;
    }

    // Before 12:00 AM on 1 Jan 2027: show live countdown when within 48 hours
    if (!forcedOff && now < NY_START && NY_START - now <= 48 * 3600 * 1000) {
      if (countdownPill && countdownTimer) {
        countdownPill.classList.remove('hidden');
        countdownTimer.textContent = formatCountdown(NY_START - now);
      }
    } else if (countdownPill) {
      countdownPill.classList.add('hidden');
    }
    return false;
  };

  if (toggleThemeBtn) {
    toggleThemeBtn.addEventListener('click', () => {
      nyUserPaused = nyActive;
      sessionStorage.setItem('nextgen-ny2027-paused', nyUserPaused ? '1' : '0');
      applyNewYearTheme(!nyActive, !nyActive);
    });
  }

  if (fireworksBtn) fireworksBtn.addEventListener('click', () => launchFireworks(5));
  if (replayBtn) replayBtn.addEventListener('click', () => launchFireworks(6));

  tickNewYearClock();
  setInterval(tickNewYearClock, 250);
})();
