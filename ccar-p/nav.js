/* Shared top nav for the 5 CCAR-P pages. Injected as HTML + its own <style> so it drops
   into either of this cert's two existing themes (quiz app: --surface/--muted/--accent-soft;
   reference pages: --bg-card/--text-dim/--accent-bg) via CSS var() fallback chains, without
   editing each page's own palette. */
(function () {
  var CSS = ''
    + '.ccarp-nav{--nb:var(--surface,var(--bg-card,#fff));--nbd:var(--border,#e2e8f0);--nt:var(--text,#0f172a);'
    + '--nm:var(--muted,var(--text-dim,#64748b));--na:var(--accent,#1d4ed8);--nas:var(--accent-soft,var(--accent-bg,#eef2ff));}'
    + '.ccarp-nav{background:var(--nb);border-bottom:1px solid var(--nbd);font-family:ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}'
    + '.ccarp-nav__inner{max-width:1180px;margin:0 auto;padding:12px 20px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 20px}'
    + '.ccarp-nav__brand{display:flex;align-items:center;gap:9px;text-decoration:none;color:var(--nt);font-weight:700;font-size:16px}'
    + '.ccarp-nav__brand img.ic{width:30px;height:30px;border-radius:7px;flex:none;object-fit:cover}'
    + '.ccarp-nav__links{display:flex;flex-wrap:wrap;gap:3px;align-items:center}'
    + '.ccarp-nav__links a{padding:8px 12px;border-radius:7px;text-decoration:none;font-size:13.5px;font-weight:500;color:var(--nm)}'
    + '.ccarp-nav__links a:hover{color:var(--nt)}'
    + '.ccarp-nav__links a[aria-current="page"]{background:var(--nas);color:var(--na);font-weight:600}'
    + '.ccarp-nav__tool{background:transparent;border:1px solid var(--nbd);border-radius:7px;padding:7px 9px;cursor:pointer;color:var(--nm);font:inherit}'
    + '.ccarp-nav__tool:hover{border-color:var(--na);color:var(--na)}'
    + '.ccarp-nav__back{font-size:12.5px;color:var(--nm);text-decoration:none;padding:8px 10px 8px 2px}'
    + '.ccarp-nav__back:hover{color:var(--nt)}';

  var PAGES = [
    { key: "home", href: "index.html", label: "Trang chủ" },
    { key: "domain", href: "domain.html", label: "Luyện theo Domain" },
    { key: "exam", href: "exam.html", label: "Full Exam" },
    { key: "cheatsheet", href: "cheatsheet.html", label: "Cheat Sheet" },
    { key: "glossary", href: "glossary.html", label: "Glossary" }
  ];

  function render(active, opts) {
    opts = opts || {};
    var mount = document.getElementById("siteNav");
    if (!mount) return;
    var style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    var links = PAGES.map(function (p) {
      var cur = p.key === active ? ' aria-current="page"' : "";
      return '<a href="' + p.href + '"' + cur + '>' + p.label + "</a>";
    }).join("");

    var themeBtn = opts.themeToggle === false ? "" : '<button type="button" class="ccarp-nav__tool" id="ccarpThemeBtn" title="Đổi giao diện sáng/tối">◐</button>';

    mount.outerHTML = '<header class="ccarp-nav"><div class="ccarp-nav__inner">' +
      '<a class="ccarp-nav__back" href="../index.html" style="margin-right:4px">&larr; Chọn chứng chỉ</a>' +
      '<a class="ccarp-nav__brand" href="index.html" style="flex:1 1 auto">' +
        '<img class="ic" src="../assets/favicon-32.png" width="30" height="30" alt="">' +
        'Luyện đề CCAR-P' +
      '</a>' +
      '<div class="ccarp-nav__links">' + links + themeBtn + '</div>' +
      '</div></header>';

    if (opts.themeToggle !== false) {
      var btn = document.getElementById("ccarpThemeBtn");
      if (btn) btn.onclick = function () {
        var r = document.documentElement;
        var next = r.dataset.theme === "dark" ? "light" : "dark";
        r.dataset.theme = next;
        try { localStorage.setItem("ccarp_theme", next); } catch (e) {}
      };
    }
  }

  window.CCARP_NAV = { render: render };
})();
