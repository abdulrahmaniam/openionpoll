/* ============================================
   Contact.js — Contact Form Handling
   ============================================ */

(function () {
  'use strict';

  var SUPABASE_URL = 'https://cgjzhgwobvjkgzlktjvo.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_rGkxPet2FY6RkLlO6_yAxw_7_Bd7tIT';
  var supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  var form = document.getElementById('contactForm');
  if (!form) return;

  var submitBtn = document.getElementById('contact-submit');
  var successMsg = document.getElementById('contact-success');
  var errorMsg = document.getElementById('contact-error');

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

    clearError('contact-name');
    clearError('contact-email');
    clearError('contact-subject');
    clearError('contact-message');

    var name = form.querySelector('#contact-name').value.trim();
    var email = form.querySelector('#contact-email').value.trim();
    var subject = form.querySelector('#contact-subject').value;
    var message = form.querySelector('#contact-message').value.trim();

    if (!name) {
      showError('contact-name', 'Name is required.');
      valid = false;
    }

    if (!email) {
      showError('contact-email', 'Email is required.');
      valid = false;
    } else if (!validateEmail(email)) {
      showError('contact-email', 'Please enter a valid email address.');
      valid = false;
    }

    if (!subject) {
      showError('contact-subject', 'Please select a subject.');
      valid = false;
    }

    if (!message) {
      showError('contact-message', 'Message is required.');
      valid = false;
    } else if (message.length > 2000) {
      showError('contact-message', 'Message must be 2000 characters or fewer.');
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

    var formData = {
      name: form.querySelector('#contact-name').value.trim(),
      email: form.querySelector('#contact-email').value.trim(),
      company: form.querySelector('#contact-company').value.trim(),
      subject: form.querySelector('#contact-subject').value,
      message: form.querySelector('#contact-message').value.trim()
    };

    // Submit to Supabase
    supabase
      .from('contact_submissions')
      .insert([{
        name: formData.name,
        email: formData.email,
        company: formData.company || null,
        subject: formData.subject,
        message: formData.message
      }])
      .then(function (response) {
        setLoading(false);
        if (response.error) {
          errorMsg.classList.remove('hidden');
        } else {
          successMsg.classList.remove('hidden');
          form.reset();
          form.querySelector('#contact-name').focus();
        }
      })
      .catch(function () {
        setLoading(false);
        errorMsg.classList.remove('hidden');
      });
  });

  // Clear errors on input
  ['contact-name', 'contact-email', 'contact-subject', 'contact-message'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', function () { clearError(id); });
      el.addEventListener('change', function () { clearError(id); });
    }
  });
})();
