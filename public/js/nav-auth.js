/* ============================================
   nav-auth.js — Auth-aware navbar for marketing site
   Loads the active Supabase session, then:
     - Logged in:  "Sign In"  -> profile menu (email, theme, sign out)
                   "Get Started" / "Open App" -> "Dashboard"
     - Logged out: leaves buttons untouched (they point to /dashboard,
                   which shows a sign-in screen)
   ============================================ */

(function () {
  'use strict';

  var SUPABASE_URL = 'https://cgjzhgwobvjkgzlktjvo.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_rGkxPet2FY6RkLlO6_yAxw_7_Bd7tIT';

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

  function setDashboardLabel(link) {
    if (link) link.textContent = 'Dashboard';
  }

  function initThemeLabel() {
    var theme = document.documentElement.getAttribute('data-theme');
    return theme === 'dark' ? 'Light Mode' : 'Dark Mode';
  }

  function buildProfileMenu(user) {
    var signIn = document.querySelector('.navbar-actions .btn-ghost');
    if (!signIn || signIn.tagName !== 'A') return;

    signIn.outerHTML =
      '<div class="profile-menu">' +
        '<button type="button" class="btn btn-ghost btn-sm profile-trigger" aria-haspopup="menu" aria-expanded="false">' +
          '<span class="profile-avatar" aria-hidden="true"></span>' +
          '<span class="profile-email"></span>' +
        '</button>' +
        '<div class="profile-dropdown" role="menu" hidden>' +
          '<div class="profile-head">' +
            '<span class="email"></span>' +
            '<span class="hint">Signed in</span>' +
          '</div>' +
          '<button type="button" class="profile-row" data-action="theme" role="menuitem"></button>' +
          '<button type="button" class="profile-row profile-row--danger" data-action="signout" role="menuitem">Sign Out</button>' +
        '</div>' +
      '</div>';

    var menu = document.querySelector('.profile-menu');
    if (!menu) return;

    var trigger = menu.querySelector('.profile-trigger');
    var dropdown = menu.querySelector('.profile-dropdown');
    var avatar = menu.querySelector('.profile-avatar');
    var emailShort = menu.querySelector('.profile-email');
    var emailFull = menu.querySelector('.profile-head .email');
    var themeRow = menu.querySelector('[data-action="theme"]');

    var label = user.email || 'Account';
    avatar.textContent = label.charAt(0);
    emailShort.textContent = label;
    emailFull.textContent = label;
    themeRow.textContent = initThemeLabel();

    function toggleDropdown(open) {
      if (open) {
        dropdown.removeAttribute('hidden');
        trigger.setAttribute('aria-expanded', 'true');
      } else {
        dropdown.setAttribute('hidden', '');
        trigger.setAttribute('aria-expanded', 'false');
      }
    }

    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleDropdown(dropdown.hasAttribute('hidden'));
    });

    document.addEventListener('click', function () { toggleDropdown(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') toggleDropdown(false);
    });

    themeRow.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      var next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      themeRow.textContent = initThemeLabel();
      if (window.localStorage) localStorage.setItem('opinionpoll-theme', next);
    });

    dropdown.querySelector('[data-action="signout"]').addEventListener('click', function () {
      var client = window.supabase && window.supabase.createClient
        ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
        : null;
      (client ? client.auth.signOut() : Promise.resolve())
        .catch(function () {})
        .then(function () { window.location.reload(); });
    });
  }

  function buildMobileProfile(user) {
    document.querySelectorAll('.mobile-menu a[href="/dashboard"]').forEach(function (a) {
      if (a.classList.contains('btn-primary')) a.textContent = 'Dashboard';
    });
    var mobileContact = document.querySelector('.mobile-menu a[href="contact.html"]');
    if (mobileContact) mobileContact.textContent = user.email || 'Signed in';
  }

  function apply(user) {
    if (!(user && user.id)) return;

    setDashboardLabel(document.querySelector('.navbar-actions .btn-primary'));
    setDashboardLabel(document.querySelector('.footer-col a[href="/dashboard"]'));
    document.querySelectorAll('.mobile-menu a[href="/dashboard"]').forEach(function (a) {
      if (a.classList.contains('btn-primary')) setDashboardLabel(a);
    });

    buildProfileMenu(user);
    buildMobileProfile(user);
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
