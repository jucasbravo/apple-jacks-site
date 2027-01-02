(function () {
  'use strict';

  function renderIcons() {
    if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
  }

  // ---- Analytics: fire GA4 + Meta events (both optional/guarded) ----
  function trackEvent(name, params) {
    try { if (window.gtag) gtag('event', name, params || {}); } catch (e) {}
    try {
      if (window.fbq) {
        if (name === 'generate_lead') fbq('track', 'Lead');
        else if (name === 'phone_click') fbq('track', 'Contact');
      }
    } catch (e) {}
  }

  // Count a click on any phone link as a lead signal (big for a local shop).
  document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
    a.addEventListener('click', function () {
      trackEvent('phone_click', { number: a.getAttribute('href').replace('tel:', '') });
    });
  });

  // ---- Sticky header: translucent blur on scroll ----
  var header = document.getElementById('site-header');
  function onScroll() {
    var scrolled = window.scrollY > 12;
    header.style.background = scrolled ? 'rgba(248,247,244,0.9)' : 'var(--aj-cream)';
    header.style.backdropFilter = scrolled ? 'blur(10px)' : 'none';
    header.style.webkitBackdropFilter = scrolled ? 'blur(10px)' : 'none';
    header.style.borderBottomColor = scrolled ? 'var(--border-1)' : 'transparent';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- Mobile hamburger menu ----
  var menuToggle = document.querySelector('.menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      var open = mobileMenu.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileMenu.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---- Quote modal ----
  var modal = document.getElementById('quote-modal');
  var dialog = document.getElementById('quote-dialog');
  var formView = document.getElementById('quote-form-view');
  var successView = document.getElementById('quote-success-view');

  // Only wire the popup when its markup is present (retired on most pages).
  if (modal && dialog && formView && successView) {
    var openModal = function () {
      formView.style.display = '';
      successView.style.display = 'none';
      modal.style.display = 'flex';
      renderIcons();
    };
    var closeModal = function () {
      modal.style.display = 'none';
    };

    document.querySelectorAll('[data-quote-open]').forEach(function (btn) {
      btn.addEventListener('click', openModal);
    });
    document.querySelectorAll('[data-quote-close]').forEach(function (btn) {
      btn.addEventListener('click', closeModal);
    });
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
    dialog.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.style.display === 'flex') closeModal();
    });
  }
  // AJAX-POST a form to its action (Formspree endpoint).
  function submitForm(formEl) {
    return fetch(formEl.action, { method: 'POST', body: new FormData(formEl), headers: { 'Accept': 'application/json' } })
      .then(function (res) { if (!res.ok) throw new Error('Form not accepted: ' + res.status); });
  }

  // Send a form; show success only once the form service has accepted it.
  function sendForm(formEl, onSent) {
    var btn = formEl.querySelector('button[type="submit"]');
    if (btn.disabled) return;                              // guard against double-submit
    var msg = formEl.querySelector('[data-send-error]');
    if (!msg) {
      msg = document.createElement('p');
      msg.setAttribute('data-send-error', '');
      msg.setAttribute('role', 'alert');
      msg.style.cssText = 'color: var(--error); font-size: 14px; font-weight: 600; line-height: 1.5; margin-top: 12px;';
      btn.parentNode.insertBefore(msg, btn.nextSibling);
    }
    msg.textContent = '';
    if (performance.now() < 4000) {                        // sent within 4s of the page opening: almost always a bot
      msg.textContent = 'That was quick! Please press send once more.';
      return;
    }
    btn.disabled = true;
    submitForm(formEl).then(function () {
      btn.disabled = false;
      onSent();
    }, function () {
      btn.disabled = false;
      msg.innerHTML = 'That didn\u2019t go through. Please try again, or call us at <a href="tel:5303651305" style="color: inherit;">(530) 365-1305</a>.';
    });
  }

  var quoteForm = document.getElementById('quote-form');
  if (quoteForm) {
    quoteForm.addEventListener('submit', function (e) {
      e.preventDefault();
      sendForm(quoteForm, function () {
        formView.style.display = 'none'; successView.style.display = ''; renderIcons();
        trackEvent('generate_lead', {
          form: 'quote_modal',
          product: (quoteForm.elements.product || {}).value,
          quantity: (quoteForm.elements.quantity || {}).value
        });
      });
    });
  }

  // ---- Contact form: validation + success (present on the homepage only) ----
  var form = document.getElementById('contact-form');
  var success = document.getElementById('contact-success');
  if (form && success) {

  function showErr(name, msg) {
    var el = form.querySelector('[data-err="' + name + '"]');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
  }
  function clearErr(name) {
    var el = form.querySelector('[data-err="' + name + '"]');
    if (!el) return;
    el.textContent = '';
    el.style.display = 'none';
  }

  form.addEventListener('input', function (e) {
    if (e.target.name) clearErr(e.target.name);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = {
      name: form.elements.name.value,
      email: form.elements.email.value,
      message: form.elements.message.value
    };
    var errors = {};
    if (!data.name.trim()) errors.name = 'Please add your name';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) errors.email = 'Enter a valid email';
    if (!data.message.trim()) errors.message = 'Tell us a bit about the job';

    ['name', 'email', 'phone', 'message'].forEach(clearErr);
    var keys = Object.keys(errors);
    keys.forEach(function (k) { showErr(k, errors[k]); });

    if (keys.length === 0) {
      sendForm(form, function () {
        form.style.display = 'none'; success.style.display = 'block'; renderIcons();
        trackEvent('generate_lead', { form: 'contact' });
      });
    }
  });

  var contactReset = document.getElementById('contact-reset');
  if (contactReset) contactReset.addEventListener('click', function () {
    form.reset();
    success.style.display = 'none';
    form.style.display = 'block';
    renderIcons();
  });

  } // end contact-form block

  // ---- Scroll reveal: fade + rise/slide/scale on enter, staggered ----
  (function initReveal() {
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    var CAP_INDEX = 7; // cap cumulative delay so long grids don't drag

    // Pre-set staggered transition delays on each child of a reveal group
    document.querySelectorAll('[data-reveal-children]').forEach(function (group) {
      var step = parseInt(group.getAttribute('data-reveal-stagger'), 10) || 70;
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.transitionDelay = (Math.min(i, CAP_INDEX) * step) + 'ms';
      });
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('is-visible');
        io.unobserve(el);

        // Once the cascade has played, clear the stagger delays so they
        // don't slow down subsequent hover transitions on the same cards.
        if (el.hasAttribute('data-reveal-children')) {
          var step = parseInt(el.getAttribute('data-reveal-stagger'), 10) || 70;
          var settle = Math.min(el.children.length, CAP_INDEX + 1) * step + 1100;
          setTimeout(function () {
            Array.prototype.forEach.call(el.children, function (child) {
              child.style.transitionDelay = '';
            });
          }, settle);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });

    document.querySelectorAll('[data-reveal], [data-reveal-children]').forEach(function (el) {
      io.observe(el);
    });
  })();

  // ---- Hero parallax: photo drifts slower than scroll for depth ----
  (function initParallax() {
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;
    var heroImg = document.querySelector('.hero-photo img');
    if (!heroImg) return;

    heroImg.style.willChange = 'transform';
    var ticking = false;
    function update() {
      // scale(1.28) gives ~14% overflow each side (~85px on the 620px hero),
      // so we can drift further for a stronger parallax without exposing a gap.
      var offset = Math.min(window.scrollY * 0.22, 80);
      heroImg.style.transform = 'scale(1.28) translate3d(0, ' + offset + 'px, 0)';
      ticking = false;
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
  })();

  renderIcons();
})();
