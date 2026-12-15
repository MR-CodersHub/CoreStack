/* ==========================================================================
   CORESTACK — CORE UI RUNTIME (NAV, THEME, TRANSITIONS, REVEALS, CONTROLS)
   ========================================================================== */

import { Store } from './store.js';

export function showToast(title, message = '', variant = 'info') {
  let stack = document.getElementById('toastStack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'toastStack';
    stack.className = 'toast-stack';
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  const colorMap = {
    info: 'var(--cyan-plasma)',
    success: 'var(--status-nominal)',
    warn: 'var(--status-warning)',
    error: 'var(--status-critical)'
  };
  toast.style.borderLeft = `3px solid ${colorMap[variant] || colorMap.info}`;
  toast.innerHTML = `
    <div style="flex:1">
      <strong style="display:block;font-size:0.86rem;margin-bottom:2px;">${escapeHtml(title)}</strong>
      ${message ? `<span style="color:var(--text-secondary);font-size:0.8rem;">${escapeHtml(message)}</span>` : ''}
    </div>
    <button type="button" aria-label="Dismiss notification" style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:1rem;line-height:1;">&times;</button>
  `;
  toast.querySelector('button').addEventListener('click', () => toast.remove());
  stack.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 4200);
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function initTheme() {
  const current = Store.getTheme();
  Store.setTheme(current);
  const btns = document.querySelectorAll('[data-theme-toggle]');
  const updateIcons = (theme) => {
    btns.forEach((btn) => {
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('title', theme === 'dark' ? 'Arctic Light Mode' : 'Deep Space Dark Mode');
      btn.innerHTML = theme === 'dark'
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    });
  };
  updateIcons(current);
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = Store.getTheme() === 'dark' ? 'light' : 'dark';
      Store.setTheme(next);
      updateIcons(next);
      window.dispatchEvent(new CustomEvent('corestack:theme', { detail: next }));
    });
  });
}

function initNavbar() {
  const header = document.querySelector('.site-header');
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';

  document.querySelectorAll('.site-header a, .mobile-drawer a').forEach((a) => {
    const href = a.getAttribute('href');
    if (href === currentFile) a.classList.add('active');
  });

  // Update Auth CTA pill in navbar if logged in
  const session = Store.getSession();
  const authSlot = document.getElementById('navAuthSlot');
  if (authSlot && session) {
    const targetDash = session.role === 'admin' ? 'admin-dashboard.html' : 'user-dashboard.html';
    authSlot.innerHTML = `
      <a href="${targetDash}" class="btn btn-sm btn-secondary">
        <span class="pulse-dot" style="width:7px;height:7px;border-radius:50%;background:var(--status-nominal);"></span>
        ${escapeHtml(session.name.split(' ')[0])} Console
      </a>
    `;
  }

  // Mobile drawer toggle
  const menuBtn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // Dropdown keyboard/click support
  document.querySelectorAll('.nav-dropdown > button').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const parent = trigger.closest('.nav-dropdown');
      const wasOpen = parent.classList.contains('open');
      document.querySelectorAll('.nav-dropdown.open').forEach((d) => d.classList.remove('open'));
      if (!wasOpen) parent.classList.add('open');
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-dropdown')) {
      document.querySelectorAll('.nav-dropdown.open').forEach((d) => d.classList.remove('open'));
    }
  });

  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}

function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  const toggle = () => btn.classList.toggle('visible', window.scrollY > 420);
  window.addEventListener('scroll', toggle, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  toggle();
}

function initScrollReveals() {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('revealed'));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  els.forEach((el) => obs.observe(el));
}

function initCounters() {
  const counters = document.querySelectorAll('[data-count-to]');
  if (!counters.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animate = (el) => {
    const target = parseFloat(el.dataset.countTo);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    if (reduced) {
      el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
      return;
    }
    const start = performance.now();
    const dur = 1250;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = (target * eased).toFixed(decimals);
      el.textContent = `${prefix}${val}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.35 }
  );
  counters.forEach((el) => obs.observe(el));
}

function initMicroInteractions() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || window.innerWidth < 768) return;

  // Holographic panel mouse glare coordinates
  document.querySelectorAll('.glass-panel').forEach((panel) => {
    panel.addEventListener('pointermove', (e) => {
      const r = panel.getBoundingClientRect();
      panel.style.setProperty('--mx', `${e.clientX - r.left}px`);
      panel.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // 3D Tilt cards
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-3px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });

  // Magnetic Buttons
  document.querySelectorAll('[data-magnetic]').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width / 2) * 0.16;
      const dy = (e.clientY - r.top - r.height / 2) * 0.16;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });
}

function initAccordions() {
  document.querySelectorAll('.accordion-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      const body = item.querySelector('.accordion-body');
      const isOpen = item.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(isOpen));
      body.style.maxHeight = isOpen ? `${body.scrollHeight}px` : '0px';
    });
  });
}

function initPageTransitions() {
  const curtain = document.getElementById('pageTransition');
  if (!curtain) return;
  window.addEventListener('pageshow', () => curtain.classList.remove('active'));
  document.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || a.target === '_blank') return;
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      curtain.classList.add('active');
      setTimeout(() => { window.location.href = href; }, 190);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavbar();
  initBackToTop();
  initScrollReveals();
  initCounters();
  initMicroInteractions();
  initAccordions();
  initPageTransitions();
});
