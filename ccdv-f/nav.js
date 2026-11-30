/* Shared top nav for the 5 CCDV-F pages. Injected as HTML + its own <style> so it drops
   into either of this cert's two existing themes (quiz app: --surface/--muted/--accent-soft;
   reference pages: --bg-card/--text-dim/--accent-bg) via CSS var() fallback chains, without
   editing each page's own palette. */
(function () {
  var CSS = ''
    + '.ccdvf-nav{--nb:var(--surface,var(--bg-card,#fff));--nbd:var(--border,#e2e8f0);--nt:var(--text,#0f172a);'
    + '--nm:var(--muted,var(--text-dim,#64748b));--na:var(--accent,#1d4ed8);--nas:var(--accent-soft,var(--accent-bg,#eef2ff));}'
    + '.ccdvf-nav{background:var(--nb);border-bottom:1px solid var(--nbd);font-family:ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}'
    + '.ccdvf-nav__inner{max-width:1180px;margin:0 auto;padding:12px 20px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 20px}'
    + '.ccdvf-nav__brand{display:flex;align-items:center;gap:9px;text-decoration:none;color:var(--nt);font-weight:700;font-size:16px}'
    + '.ccdvf-nav__brand img.ic{width:30px;height:30px;border-radius:7px;flex:none;object-fit:cover}'
    + '.ccdvf-nav__links{display:flex;flex-wrap:wrap;gap:3px;align-items:center}'
    + '.ccdvf-nav__links a{padding:8px 12px;border-radius:7px;text-decoration:none;font-size:13.5px;font-weight:500;color:var(--nm)}'
    + '.ccdvf-nav__links a:hover{color:var(--nt)}'
    + '.ccdvf-nav__links a[aria-current="page"]{background:var(--nas);color:var(--na);font-weight:600}'
    + '.ccdvf-nav__tool{background:transparent;border:1px solid var(--nbd);border-radius:7px;padding:7px 9px;cursor:pointer;color:var(--nm);font:inherit}'
    + '.ccdvf-nav__tool:hover{border-color:var(--na);color:var(--na)}'
    + '.ccdvf-nav__back{font-size:12.5px;color:var(--nm);text-decoration:none;padding:8px 10px 8px 2px}'
    + '.ccdvf-nav__back:hover{color:var(--nt)}';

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

    var themeBtn = opts.themeToggle === false ? "" : '<button type="button" class="ccdvf-nav__tool" id="ccdvfThemeBtn" title="Đổi giao diện sáng/tối">◐</button>';

    mount.outerHTML = '<header class="ccdvf-nav"><div class="ccdvf-nav__inner">' +
      '<a class="ccdvf-nav__back" href="../index.html" style="margin-right:4px">&larr; Chọn chứng chỉ</a>' +
      '<a class="ccdvf-nav__brand" href="index.html" style="flex:1 1 auto">' +
        '<img class="ic" src="../assets/favicon-32.png" width="30" height="30" alt="">' +
        'Luyện đề CCDV-F' +
      '</a>' +
      '<div class="ccdvf-nav__links">' + links + themeBtn + '</div>' +
      '</div></header>';

    if (opts.themeToggle !== false) {
      var btn = document.getElementById("ccdvfThemeBtn");
      if (btn) btn.onclick = function () {
        var r = document.documentElement;
        var next = r.dataset.theme === "dark" ? "light" : "dark";
        r.dataset.theme = next;
        try { localStorage.setItem("ccdvf_theme", next); } catch (e) {}
      };
    }
  }

  window.CCDVF_NAV = { render: render };
})();
