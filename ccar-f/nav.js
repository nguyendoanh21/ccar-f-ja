/* Shared top nav for the 6 CCAR-F pages. Injected as HTML + its own <style>, same pattern as
   ccar-p/nav.js: uses CSS var() fallback chains so it drops cleanly onto cheatsheet.html/
   glossary.html's own existing palette too, without having to restyle their content. */
(function () {
  var CSS = ''
    + '.ccarf-nav{--nb:var(--surface,var(--bg-card,#fff));--nbd:var(--border,#e2e8f0);--nt:var(--text,#0f172a);'
    + '--nm:var(--muted,var(--text-dim,#64748b));--na:var(--accent,#1d4ed8);--nas:var(--accent-soft,var(--accent-bg,#eef2ff));}'
    + '.ccarf-nav{background:var(--nb);border-bottom:1px solid var(--nbd);font-family:ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}'
    + '.ccarf-nav__inner{max-width:1180px;margin:0 auto;padding:12px 20px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 20px}'
    + '.ccarf-nav__brand{display:flex;align-items:center;gap:9px;text-decoration:none;color:var(--nt);font-weight:700;font-size:16px}'
    + '.ccarf-nav__brand img.ic{width:30px;height:30px;border-radius:7px;flex:none;object-fit:cover}'
    + '.ccarf-nav__links{display:flex;flex-wrap:wrap;gap:3px;align-items:center}'
    + '.ccarf-nav__links a{padding:8px 12px;border-radius:7px;text-decoration:none;font-size:13.5px;font-weight:500;color:var(--nm)}'
    + '.ccarf-nav__links a:hover{color:var(--nt)}'
    + '.ccarf-nav__links a[aria-current="page"]{background:var(--nas);color:var(--na);font-weight:600}'
    + '.ccarf-nav__tool{background:transparent;border:1px solid var(--nbd);border-radius:7px;padding:7px 9px;cursor:pointer;color:var(--nm);font:inherit}'
    + '.ccarf-nav__tool:hover{border-color:var(--na);color:var(--na)}'
    + '.ccarf-nav__back{font-size:12.5px;color:var(--nm);text-decoration:none;padding:8px 10px 8px 2px}'
    + '.ccarf-nav__back:hover{color:var(--nt)}';

  var PAGES = [
    { key: "home", href: "index.html", label: "Trang chủ" },
    { key: "hoc", href: "hoc.html", label: "Học theo chương" },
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

    var themeBtn = opts.themeToggle === false ? "" : '<button type="button" class="ccarf-nav__tool" id="ccarfThemeBtn" title="Đổi giao diện sáng/tối">◐</button>';

    mount.outerHTML = '<header class="ccarf-nav"><div class="ccarf-nav__inner">' +
      '<a class="ccarf-nav__back" href="../index.html" style="margin-right:4px">&larr; Chọn chứng chỉ</a>' +
      '<a class="ccarf-nav__brand" href="index.html" style="flex:1 1 auto">' +
        '<img class="ic" src="../assets/favicon-32.png" width="30" height="30" alt="">' +
        'Luyện đề CCAR-F' +
      '</a>' +
      '<div class="ccarf-nav__links">' + links + themeBtn + '</div>' +
      '</div></header>';

    if (opts.themeToggle !== false) {
      var btn = document.getElementById("ccarfThemeBtn");
      if (btn) btn.onclick = function () {
        var r = document.documentElement;
        var next = r.dataset.theme === "dark" ? "light" : "dark";
        r.dataset.theme = next;
        try { localStorage.setItem("ccarf_theme", next); } catch (e) {}
      };
    }
  }

  window.CCARF_NAV = { render: render };
})();
