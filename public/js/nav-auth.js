/* ============================================
   nav-auth.js - Auth-aware navbar for marketing site
   Loads the active Supabase session, then:
     - Logged in:  hides "Sign In" + "Get Started", shows a single
                   settings icon. Clicking it opens an account menu
                   with: Profile, Dashboard, Theme (dark mode) and Sign Out.
                   The theme toggle lives ONLY here.
     - Logged out: leaves the static CTAs as-is (they point to /login).
   ============================================ */

(function () {
  'use strict';

  var SUPABASE_URL = 'https://cgjzhgwobvjkgzlktjvo.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_rGkxPet2FY6RkLlO6_yAxw_7_Bd7tIT';
  var THEME_KEY = 'opinionpoll-theme';

  function loadSupabase(cb) {
    if (window.supabase && window.supabase.createClient) {
      cb(window.supabase);
      return;
    }
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    s.onload = function () { cb(window.supabase); };
    s.onerror = function () { cb(null); };
    document.head.appendChild(s);
  }

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    var sw = document.querySelector('.account-theme-toggle');
    if (sw) {
      sw.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false');
      var label = sw.closest('.account-theme-row').querySelector('.account-theme-label');
      if (label) label.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
    }
  }

  function accountRowIcon(svg) {
    return svg;
  }

  function buildAccountMenu(user) {
    var holder = document.querySelector('.nav-account');
    if (!holder) return;

    var name = user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name)
      || user.name
      || user.email
      || 'Account';
    var email = user.email || '';
    var initial = String(name).charAt(0) || 'A';

    var gearIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';

    holder.innerHTML =
      '<div class="account-menu">' +
        '<button type="button" class="nav-settings" aria-label="Account settings" aria-haspopup="true" aria-expanded="false">' +
          gearIcon +
        '</button>' +
        '<div class="account-dropdown" role="menu" hidden>' +
          '<div class="account-head">' +
            '<span class="account-avatar" aria-hidden="true">' + initial + '</span>' +
            '<div class="account-meta">' +
              '<span class="account-name"></span>' +
              '<span class="account-email"></span>' +
            '</div>' +
          '</div>' +
          '<a href="/profile" class="account-row" role="menuitem">' +
            '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' +
            'Profile' +
          '</a>' +
          '<a href="/dashboard" class="account-row" role="menuitem">' +
            '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>' +
            'Dashboard' +
          '</a>' +
          '<button type="button" class="account-theme-row" role="menuitem" aria-label="Toggle dark mode">' +
            '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>' +
            '<span class="account-theme-label"></span>' +
            '<span class="account-theme-toggle" role="switch" aria-checked="false"></span>' +
          '</button>' +
          '<button type="button" class="account-row account-row--danger" data-action="signout" role="menuitem">' +
            '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>' +
            'Sign Out' +
          '</button>' +
        '</div>' +
      '</div>';

    var menu = holder.querySelector('.account-menu');
    var trigger = holder.querySelector('.nav-settings');
    var dropdown = holder.querySelector('.account-dropdown');
    var nameEl = holder.querySelector('.account-name');
    var emailEl = holder.querySelector('.account-email');
    var themeRow = holder.querySelector('.account-theme-row');
    var themeToggle = holder.querySelector('.account-theme-toggle');
    var themeLabel = holder.querySelector('.account-theme-label');

    nameEl.textContent = name;
    emailEl.textContent = email;
    themeLabel.textContent = getTheme() === 'dark' ? 'Light Mode' : 'Dark Mode';
    themeToggle.setAttribute('aria-checked', getTheme() === 'dark' ? 'true' : 'false');

    function toggleDropdown(open) {
      if (open) {
        dropdown.removeAttribute('hidden');
        trigger.setAttribute('aria-expanded', 'true');
        document.addEventListener('click', onClickOutside);
        document.addEventListener('keydown', onEscape);
      } else {
        dropdown.setAttribute('hidden', '');
        trigger.setAttribute('aria-expanded', 'false');
        document.removeEventListener('click', onClickOutside);
        document.removeEventListener('keydown', onEscape);
      }
    }

    function onClickOutside(e) {
      if (!menu.contains(e.target)) toggleDropdown(false);
    }

    function onEscape(e) {
      if (e.key === 'Escape') toggleDropdown(false);
    }

    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleDropdown(dropdown.hasAttribute('hidden'));
    });

    themeRow.addEventListener('click', function () {
      setTheme(getTheme() === 'dark' ? 'light' : 'dark');
    });

    holder.querySelector('[data-action="signout"]').addEventListener('click', function () {
      var client = window.supabase && window.supabase.createClient
        ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
        : null;
      (client ? client.auth.signOut() : Promise.resolve())
        .catch(function () {})
        .then(function () { window.location.href = '/'; });
    });
  }

  function upgradeToDashboard(link) {
    if (!link || link.tagName !== 'A') return;
    link.textContent = 'Dashboard';
    link.setAttribute('href', '/dashboard');
  }

  function apply(user) {
    if (user && user.id) {
      // Hide Sign In + Get Started, reveal settings icon
      var signin = document.querySelector('.nav-signin');
      var cta = document.querySelector('.nav-cta');
      if (signin) signin.style.display = 'none';
      if (cta) cta.style.display = 'none';
      var holder = document.querySelector('.nav-account');
      if (holder) holder.removeAttribute('hidden');

      upgradeToDashboard(document.querySelector('.mobile-menu .btn-primary'));
      upgradeToDashboard(document.querySelector('.hero-actions .btn-ink'));
      document.querySelectorAll('.footer-col a[href="/login"]').forEach(function (a) {
        upgradeToDashboard(a);
      });

      buildAccountMenu(user);
    }
    // Logged out: leave static CTAs (they point to /login) and nav-account hidden.
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadSupabase(function (sb) {
      if (!sb) return;
      sb.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
        .auth.getSession()
        .then(function (res) { apply(res.data.session ? res.data.session.user : null); })
        .catch(function () { apply(null); });
    });
  });
})();
