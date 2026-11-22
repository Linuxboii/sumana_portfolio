/* Sumana Kasturi — site runtime: modes, theme, menu, contact, print, fun-mode loader. */
(function () {
  'use strict';
  var root = document.documentElement;
  var MODE_KEY = 'sk-mode', THEME_KEY = 'sk-theme', LAST_KEY = 'sk-last-mode';
  var noFun = root.hasAttribute('data-nofun');

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- design mode ---------- */
  function setMode(mode) {
    if (mode !== 'min' && mode !== 'max' && mode !== 'fun') mode = 'min';
    if (mode === 'fun' && noFun) { location.href = '/?mode=fun'; return; }
    var prev = root.getAttribute('data-mode');
    if (prev !== 'fun' && mode === 'fun') store(LAST_KEY, prev || 'min');
    root.setAttribute('data-mode', mode);
    store(MODE_KEY, mode);
    // keep URLs clean once the choice is remembered
    if (/[?&]mode=/.test(location.search)) {
      var u = new URL(location.href); u.searchParams.delete('mode');
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    }
    if (mode === 'fun') { startFun(); window.scrollTo(0, 0); }
    else if (prev === 'fun') { stopFun(); window.scrollTo(0, 0); }
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-mode-set],[data-mode-toggle],[data-theme-toggle],[data-menu],[data-print]');
    if (!t) return;
    if (t.hasAttribute('data-mode-set')) setMode(t.getAttribute('data-mode-set'));
    else if (t.hasAttribute('data-mode-toggle')) setMode(root.getAttribute('data-mode') === 'max' ? 'min' : 'max');
    else if (t.hasAttribute('data-theme-toggle')) {
      var dark = !root.classList.contains('dark');
      root.classList.toggle('dark', dark);
      store(THEME_KEY, dark ? 'dark' : 'light');
    } else if (t.hasAttribute('data-menu')) {
      var nav = document.getElementById('mobile-nav');
      var open = nav.hasAttribute('hidden');
      if (open) nav.removeAttribute('hidden'); else nav.setAttribute('hidden', '');
      t.setAttribute('aria-expanded', String(open));
      t.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    } else if (t.hasAttribute('data-print')) window.print();
  });

  /* ---------- contact form → prefilled email ---------- */
  document.addEventListener('submit', function (ev) {
    var form = ev.target.closest('[data-contact]');
    if (!form) return;
    ev.preventDefault();
    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim();
    var msg = form.elements.message.value.trim();
    var note = form.querySelector('[data-form-note]');
    if (!name || !msg || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (note) note.textContent = 'Please add your name, a valid email and a message.';
      return;
    }
    var subject = 'Hello from ' + name;
    var body = msg + '\n\n— ' + name + '\n' + email;
    location.href = 'mailto:sumanakasturi11@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    if (note) note.textContent = 'Your email app should open with the message ready. If it does not, write to sumanakasturi11@gmail.com.';
  });

  /* ---------- résumé auto-print ---------- */
  if (/[?&]print=1/.test(location.search)) {
    window.addEventListener('load', function () { setTimeout(function () { window.print(); }, 350); });
  }

  /* ---------- fun mode: loaded on demand ---------- */
  var funLoading = null;
  function loadFun() {
    if (funLoading) return funLoading;
    var cssReady = new Promise(function (resolve) {
      var css = document.createElement('link');
      css.rel = 'stylesheet'; css.href = '/assets/fun.css';
      css.onload = resolve; css.onerror = resolve;
      document.head.appendChild(css);
    });
    var htmlReady = fetch('/assets/fun.html', { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error('fun ' + r.status); return r.text(); });
    funLoading = Promise.all([htmlReady, cssReady])
      .then(function (res) { return res[0]; })
      .then(function (html) {
        document.getElementById('fun-root').innerHTML = html;
        return new Promise(function (resolve, reject) {
          var s = document.createElement('script');
          s.type = 'module'; s.src = '/assets/fun.js'; s.onload = resolve; s.onerror = reject;
          document.body.appendChild(s);
        });
      });
    return funLoading;
  }
  function startFun() {
    loadFun().then(function () {
      if (root.getAttribute('data-mode') === 'fun' && window.FunMode) window.FunMode.start();
    }).catch(function () { setMode(read(LAST_KEY) || 'min'); });
  }
  function stopFun() { if (window.FunMode) window.FunMode.stop(); }

  if (root.getAttribute('data-mode') === 'fun') startFun();
})();
