// Renders recent Substack posts into #sub-list.
// Primary source: substack.json (kept fresh daily by the GitHub Action).
// Fallback: live-fetch the RSS feed through a CORS proxy.
(function () {
  var mount = document.getElementById("sub-list");
  if (!mount) return;

  var FEED = "https://tannerturnpaugh.substack.com/feed";
  var HOME = "https://tannerturnpaugh.substack.com";
  var MAX = parseInt(mount.getAttribute("data-count") || "3", 10);

  function fmt(str) {
    if (!str) return "";
    var d = new Date(str);
    return isNaN(d) ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function render(posts) {
    if (!posts || !posts.length) { mount.innerHTML = ""; return; }
    mount.innerHTML = posts.slice(0, MAX).map(function (p) {
      return '<a class="sub-item" href="' + esc(p.url) + '" target="_blank" rel="noopener">' +
        '<span class="t">' + esc(p.title) + "</span>" +
        '<span class="d">' + esc(p.date || "") + "</span></a>";
    }).join("");
  }

  async function load() {
    // Primary: the file the GitHub Action keeps up to date.
    try {
      var res = await fetch("substack.json", { cache: "no-store" });
      if (res.ok) {
        var data = await res.json();
        if (Array.isArray(data) && data.length) { render(data); return; }
      }
    } catch (e) { /* fall through */ }

    // Fallback: live feed through a CORS proxy.
    var proxies = [
      function (u) { return "https://api.allorigins.win/raw?url=" + encodeURIComponent(u); },
      function (u) { return "https://corsproxy.io/?url=" + encodeURIComponent(u); }
    ];
    for (var i = 0; i < proxies.length; i++) {
      try {
        var ctrl = new AbortController();
        var timer = setTimeout(function () { ctrl.abort(); }, 6000);
        var r = await fetch(proxies[i](FEED), { signal: ctrl.signal });
        clearTimeout(timer);
        if (!r.ok) continue;
        var text = await r.text();
        var doc = new DOMParser().parseFromString(text, "text/xml");
        var items = [].slice.call(doc.querySelectorAll("item")).slice(0, MAX).map(function (it) {
          function g(t) { var e = it.querySelector(t); return e ? e.textContent.trim() : ""; }
          return { title: g("title") || "Untitled", url: g("link") || HOME, date: fmt(g("pubDate")) };
        });
        if (items.length) { render(items); return; }
      } catch (e) { /* try next proxy */ }
    }
    render([]); // nothing found: clear the skeletons
  }

  load();
})();
