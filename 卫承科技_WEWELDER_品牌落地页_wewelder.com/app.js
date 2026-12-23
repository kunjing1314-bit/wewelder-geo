/* WEWELDER landing page — small progressive-enhancement script (no dependencies) */
(function () {
  'use strict';

  /* ---------- footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- mobile navigation ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  if (toggle && nav) {
    var closeNav = function () {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        closeNav();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeNav();
        toggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      closeNav();
    });
  }

  /* ---------- YouTube facade: load the player only on a click ---------- */
  var cards = document.querySelectorAll('.video-card');

  Array.prototype.forEach.call(cards, function (card) {
    var button = card.querySelector('.video-frame');
    if (!button) return;

    var id = (card.getAttribute('data-video-id') || '').trim();
    var title = card.getAttribute('data-video-title') || 'WEWELDER product video';

    if (!id) {
      card.classList.add('is-placeholder');
      button.disabled = true;
      button.setAttribute('aria-disabled', 'true');
      button.title = 'This clip is still in production.';
      return;
    }

    card.classList.add('is-live');

    button.addEventListener('click', function () {
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
        '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      iframe.title = title;
      iframe.loading = 'lazy';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.setAttribute('allowfullscreen', '');
      button.parentNode.replaceChild(iframe, button);
    });
  });

  /* ---------- RFQ form: capture source data, guard the unconfigured state ---------- */
  var form = document.getElementById('rfq-form');
  if (!form) return;

  var statusEl = document.getElementById('form-status');

  var setValue = function (id, value) {
    var el = document.getElementById(id);
    if (el) el.value = value || '';
  };

  setValue('f-page-url', window.location.href);
  setValue('f-referrer', document.referrer);

  try {
    var params = new URLSearchParams(window.location.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(function (key) {
      var fieldId = 'f-' + key.replace('_', '-');
      setValue(fieldId, params.get(key));
    });
  } catch (err) {
    /* URLSearchParams is available in every browser that runs this page; ignore failures. */
  }

  var action = form.getAttribute('action') || '';
  var configured = action.indexOf('REPLACE_ME') === -1;

  form.addEventListener('submit', function (event) {
    if (configured) return;

    event.preventDefault();

    if (statusEl) {
      statusEl.classList.add('is-error');
      statusEl.textContent = 'The form backend is not connected yet. ' +
        'Please email sales@weiching-tech.com with the torch model and part number.';
    }
  });
})();
