/* ============================================
   Waitlist.js — Waitlist Form Handling
   ============================================ */

(function () {
  'use strict';

  var SUPABASE_URL = 'https://cgjzhgwobvjkgzlktjvo.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_rGkxPet2FY6RkLlO6_yAxw_7_Bd7tIT';
  var supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  var form = document.getElementById('waitlistForm');
  if (!form) return;

  var submitBtn = document.getElementById('wl-submit');
  var successMsg = document.getElementById('wl-success');
  var errorMsg = document.getElementById('wl-error');

  function showError(fieldId, message) {
    var input = document.getElementById(fieldId);
    var error = document.getElementById(fieldId + '-error');
    if (input) input.setAttribute('aria-invalid', 'true');
    if (error) error.textContent = message;
  }

  function clearError(fieldId) {
    var input = document.getElementById(fieldId);
    var error = document.getElementById(fieldId + '-error');
    if (input) input.removeAttribute('aria-invalid');
    if (error) error.textContent = '';
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validate() {
    var valid = true;
    clearError('wl-email');

    var email = form.querySelector('#wl-email').value.trim();

    if (!email) {
      showError('wl-email', 'Email is required.');
      valid = false;
    } else if (!validateEmail(email)) {
      showError('wl-email', 'Please enter a valid email address.');
      valid = false;
    }

    return valid;
  }

  function setLoading(loading) {
    var textEl = submitBtn.querySelector('.btn-text');
    var loadingEl = submitBtn.querySelector('.btn-loading');
    if (loading) {
      submitBtn.disabled = true;
      textEl.classList.add('hidden');
      loadingEl.classList.remove('hidden');
    } else {
      submitBtn.disabled = false;
      textEl.classList.remove('hidden');
      loadingEl.classList.add('hidden');
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    successMsg.classList.add('hidden');
    errorMsg.classList.add('hidden');

    var data = {
      email: form.querySelector('#wl-email').value.trim(),
      company: form.querySelector('#wl-company').value.trim(),
      role: form.querySelector('#wl-role').value.trim()
    };

    // Submit to Supabase
    supabase
      .from('waitlist_signups')
      .insert([{
        email: data.email,
        company: data.company || null,
        role: data.role || null
      }])
      .then(function (response) {
        setLoading(false);
        if (response.error) {
          errorMsg.classList.remove('hidden');
        } else {
          successMsg.classList.remove('hidden');
          form.reset();
          form.querySelector('#wl-email').focus();
        }
      })
      .catch(function () {
        setLoading(false);
        errorMsg.classList.remove('hidden');
      });
  });

  // Clear errors on input
  var emailInput = document.getElementById('wl-email');
  if (emailInput) {
    emailInput.addEventListener('input', function () { clearError('wl-email'); });
  }
})();
