// Dark-mode toggle for the Classical site.
// Applies the saved choice (or the OS preference when none saved) as
// <html data-theme="dark">, and wires every [data-theme-toggle] button.
(function () {
  var root = document.documentElement;
  var KEY = 'tt-theme';

  function apply(t) {
    if (t === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
  }
  function isDark() { return root.getAttribute('data-theme') === 'dark'; }

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var system = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  apply(saved || system);

  function sync() {
    var dark = isDark();
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(dark));
      var s = b.querySelector('.i-sun'), m = b.querySelector('.i-moon');
      if (s) s.style.display = dark ? 'none' : 'block';
      if (m) m.style.display = dark ? 'block' : 'none';
    });
  }
  function toggle() {
    var next = isDark() ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem(KEY, next); } catch (e) {}
    sync();
  }
  function wire() {
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      if (!b.__wired) { b.__wired = true; b.addEventListener('click', toggle); }
    });
    sync();
  }

  if (document.readyState !== 'loading') wire();
  else document.addEventListener('DOMContentLoaded', wire);
  // DC re-renders can recreate the nav; keep buttons wired.
  if (document.body) new MutationObserver(wire).observe(document.body, { childList: true, subtree: true });
})();
