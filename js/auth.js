/* ==========================================================================
   CORESTACK — AUTHENTICATION CONSOLES (LOGIN & SIGNUP DEMO FLOWS)
   Client-side demo authentication using LocalStorage / SessionStorage
   ========================================================================== */

import { Store } from './store.js';
import { showToast, escapeHtml } from './core.js';

function bindPasswordToggles() {
  document.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.togglePw);
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
      btn.innerHTML = isHidden
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
    });
  });
}

function initLoginPage() {
  const form = document.getElementById('loginForm');
  const emailIn = document.getElementById('loginEmail');
  const pwIn = document.getElementById('loginPassword');
  const rememberIn = document.getElementById('rememberMe');
  const alertBox = document.getElementById('loginAlertBox');
  const sessionInfo = document.getElementById('sessionDiagOut');

  const updateSessionDiag = () => {
    if (!sessionInfo) return;
    const active = Store.getSession();
    sessionInfo.innerHTML = active
      ? `Active Session Detected: <strong class="text-cyan">${escapeHtml(active.name)}</strong> (${escapeHtml(active.role.toUpperCase())}) — Persistence: <span class="font-mono">${localStorage.getItem('corestack_auth_session') ? 'localStorage (Remember-Me ON)' : 'sessionStorage (Ephemeral)'}</span>`
      : 'No active session token stored. Sign in above or select a demo operator profile.';
  };
  updateSessionDiag();

  // Demo Credential Auto-Fill Buttons
  document.getElementById('fillClientDemo')?.addEventListener('click', () => {
    emailIn.value = 'elena.vance@apexorbital.demo';
    pwIn.value = 'CoreStack!Client2026';
    showToast('Demo Client Loaded', 'Ready to sign in to User Dashboard.', 'info');
  });

  document.getElementById('fillAdminDemo')?.addEventListener('click', () => {
    emailIn.value = 'admin@corestack.demo';
    pwIn.value = 'CoreStack!Admin2026';
    showToast('Demo Admin Loaded', 'Ready to sign in to Admin Operations Console.', 'info');
  });

  // Recovery Quick Trigger
  document.getElementById('recoveryForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const recEmail = document.getElementById('recoveryEmail')?.value.trim() || '';
    const recMsg = document.getElementById('recoveryMsg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recEmail)) {
      if (recMsg) recMsg.textContent = 'Enter a valid email address for simulated recovery dispatch.';
      return;
    }
    if (recMsg) recMsg.innerHTML = `<span class="text-cyan">Simulated hardware recovery token dispatched to ${escapeHtml(recEmail)}.</span>`;
    showToast('Recovery Token Sent (Demo)', recEmail, 'success');
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = emailIn.value.trim().toLowerCase();
      const pw = pwIn.value;
      const errEmail = document.getElementById('loginEmailErr');
      const errPw = document.getElementById('loginPwErr');

      let ok = true;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailIn.classList.add('error');
        errEmail.textContent = 'Valid corporate email address required.';
        ok = false;
      } else {
        emailIn.classList.remove('error');
        errEmail.textContent = '';
      }

      if (pw.length < 8) {
        pwIn.classList.add('error');
        errPw.textContent = 'Password must be at least 8 characters.';
        ok = false;
      } else {
        pwIn.classList.remove('error');
        errPw.textContent = '';
      }

      if (!ok) {
        alertBox.innerHTML = '<div class="status-badge status-critical">Validation Failed — Check Highlighted Inputs</div>';
        return;
      }

      const users = Store.getUsers();
      const matched = users.find((u) => u.email.toLowerCase() === email && u.password === pw);

      if (!matched) {
        alertBox.innerHTML = '<div class="status-badge status-critical">Authentication Denied — Invalid Demo Credentials</div>';
        showToast('Invalid Credentials', 'Use Demo Client/Admin quick-fill or register a new account.', 'error');
        return;
      }

      Store.setSession(matched, rememberIn.checked);
      updateSessionDiag();
      alertBox.innerHTML = `<div class="status-badge status-nominal">Access Granted — Redirecting to ${matched.role.toUpperCase()} Console...</div>`;
      showToast('Authenticated', `Welcome back, ${matched.name}`, 'success');

      setTimeout(() => {
        window.location.href = matched.role === 'admin' ? 'admin-dashboard.html' : 'user-dashboard.html';
      }, 750);
    });
  }
}

function initSignupPage() {
  const form = document.getElementById('signupForm');
  const pwIn = document.getElementById('suPassword');
  const confirmIn = document.getElementById('suConfirm');
  const strengthFill = document.getElementById('pwStrengthFill');
  const strengthLabel = document.getElementById('pwStrengthLabel');
  const entropyOut = document.getElementById('entropyLiveBreakdown');
  const successBox = document.getElementById('signupSuccessBox');

  const evaluateStrength = (val) => {
    let score = 0;
    const checks = {
      len: val.length >= 10,
      upper: /[A-Z]/.test(val),
      num: /[0-9]/.test(val),
      sym: /[^A-Za-z0-9]/.test(val)
    };
    Object.values(checks).forEach((passed) => { if (passed) score += 25; });
    if (val.length >= 14 && score === 100) score = 100;

    if (strengthFill && strengthLabel) {
      strengthFill.style.width = `${score}%`;
      if (score <= 25) {
        strengthFill.style.backgroundColor = 'var(--status-critical)';
        strengthLabel.textContent = 'Weak — Add length, uppercase, digits & symbol';
      } else if (score <= 75) {
        strengthFill.style.backgroundColor = 'var(--status-warning)';
        strengthLabel.textContent = 'Moderate — Meets basic threshold';
      } else {
        strengthFill.style.backgroundColor = 'var(--status-nominal)';
        strengthLabel.textContent = 'Hardened — Enterprise Grade Entropy';
      }
    }

    if (entropyOut) {
      entropyOut.innerHTML = `
        <li class="font-mono" style="color:${checks.len ? 'var(--status-nominal)' : 'var(--text-muted)'};">${checks.len ? '[PASS]' : '[WAIT]'} Minimum 10+ characters</li>
        <li class="font-mono" style="color:${checks.upper ? 'var(--status-nominal)' : 'var(--text-muted)'};">${checks.upper ? '[PASS]' : '[WAIT]'} Uppercase character included</li>
        <li class="font-mono" style="color:${checks.num ? 'var(--status-nominal)' : 'var(--text-muted)'};">${checks.num ? '[PASS]' : '[WAIT]'} Numeric digit included</li>
        <li class="font-mono" style="color:${checks.sym ? 'var(--status-nominal)' : 'var(--text-muted)'};">${checks.sym ? '[PASS]' : '[WAIT]'} Special symbol (!@#$) included</li>
      `;
    }
    return score;
  };

  pwIn?.addEventListener('input', () => evaluateStrength(pwIn.value));

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('suName').value.trim();
      const org = document.getElementById('suOrg').value.trim();
      const email = document.getElementById('suEmail').value.trim();
      const phone = document.getElementById('suPhone').value.trim();
      const region = document.getElementById('suRegion').value;
      const terms = document.getElementById('suTerms').checked;

      let valid = true;
      const setErr = (id, msg) => {
        const el = document.getElementById(id);
        if (el) el.textContent = msg;
        if (msg) valid = false;
      };

      setErr('suNameErr', name.length >= 2 ? '' : 'Full name is required.');
      setErr('suOrgErr', org.length >= 2 ? '' : 'Organization name is required.');
      setErr('suEmailErr', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Valid work email is required.');
      setErr('suPhoneErr', phone.length >= 7 ? '' : 'Contact phone number is required.');
      setErr('suPwErr', evaluateStrength(pwIn.value) >= 50 ? '' : 'Password must reach at least Moderate strength.');
      setErr('suConfirmErr', pwIn.value === confirmIn.value ? '' : 'Passwords do not match.');
      setErr('suTermsErr', terms ? '' : 'You must accept the simulated demo terms.');

      if (!valid) {
        showToast('Registration Incomplete', 'Resolve highlighted validation checks.', 'error');
        return;
      }

      const users = Store.getUsers();
      if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        setErr('suEmailErr', 'An account with this email already exists in local demo store.');
        return;
      }

      const newUser = {
        id: `usr-${Date.now()}`,
        name,
        org,
        email,
        phone,
        role: 'client',
        tier: 'Starter Bare-Metal Allocation',
        region,
        password: pwIn.value
      };
      users.push(newUser);
      Store.saveUsers(users);
      Store.setSession(newUser, true);

      if (successBox) {
        successBox.style.display = 'block';
        successBox.innerHTML = `
          <span class="status-badge status-nominal">ACCOUNT PROVISIONED (SIMULATED DEMO)</span>
          <h3 style="margin-top:0.75rem;">Welcome to CoreStack, ${escapeHtml(name)}</h3>
          <p class="text-muted" style="margin-block:0.5rem 1.1rem;">Organization <strong>${escapeHtml(org)}</strong> bound to primary region <span class="font-mono text-cyan">${escapeHtml(region)}</span>.</p>
          <a href="user-dashboard.html" class="btn btn-primary">Enter Client Infrastructure Console &rarr;</a>
        `;
      }
      form.reset();
      evaluateStrength('');
      showToast('Account Created', 'Session activated in local storage.', 'success');
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  bindPasswordToggles();
  const page = document.body.dataset.page;
  if (page === 'login') initLoginPage();
  if (page === 'signup') initSignupPage();
});
