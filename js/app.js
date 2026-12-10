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

  // 3. Scroll Reveal
  const revealEls = document.querySelectorAll('[data-reveal]');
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
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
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
})();
