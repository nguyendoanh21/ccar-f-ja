/* CCDV-F shared quiz engine — copy of ccar-p's app.js pattern (see docs/ccar-p/architecture.md)
   so domain.html and exam.html can reuse the same battle-tested choice/yesno/match rendering,
   grading and explanation logic instead of reimplementing it. */
(function (global) {
  "use strict";

  var OPT_LETTERS = "ABCDE";
  var ROW_LETTERS = "ABCDEF";
  var KIND_LABEL = { choice: "Trắc nghiệm", yesno: "Đúng / Sai", match: "Ghép nhóm" };

  var DOMAINS = [
    { code: "D1", name: "Agents and Workflows", vi: "Agent & workflow", weight: 14.7,
      desc: "Phân biệt workflow (chuỗi bước cố định) với agent (vòng lặp tự quyết định), chọn kiến trúc phù hợp bài toán, dùng Claude Agent SDK để xây agent/subagent, quản lý vòng lặp tool-use và điều kiện dừng." },
    { code: "D2", name: "Applications and Integration", vi: "Ứng dụng & tích hợp", weight: 33.1,
      desc: "Thiết kế ứng dụng Claude (luồng dữ liệu, streaming, xử lý lỗi), nền tảng software engineering khi tích hợp LLM vào hệ thống thật, cơ chế Claude API/SDK (messages, system prompt, tool_use, stop_reason, token accounting)." },
    { code: "D3", name: "Claude Code", vi: "Claude Code", weight: 3.1,
      desc: "Dùng Claude Code CLI cho công việc phát triển: slash command, skill, hook, CLAUDE.md, plan mode, cấu hình và quy ước làm việc với agent trong vòng lặp code." },
    { code: "D4", name: "Eval, Testing, and Debugging", vi: "Eval, testing & debug", weight: 2.6,
      desc: "Xây bộ eval cho ứng dụng Claude, viết test case, debug khi output sai/không ổn định, phân biệt lỗi do prompt, do model, hay do tool/hệ thống xung quanh." },
    { code: "D5", name: "Model Selection and Optimization", vi: "Chọn model & tối ưu", weight: 16.8,
      desc: "Chọn model phù hợp theo tác vụ/chi phí/độ trễ, dùng extended thinking hợp lý, các kỹ thuật tối ưu (caching, batching) và đánh đổi giữa chất lượng – chi phí – tốc độ." },
    { code: "D6", name: "Prompt and Context Engineering", vi: "Prompt & context engineering", weight: 11.0,
      desc: "Kỹ thuật viết prompt hiệu quả (system prompt, few-shot, structured output), quản lý context window, chiến lược rút gọn/ưu tiên thông tin khi context dài." },
    { code: "D7", name: "Security and Safety", vi: "Bảo mật & an toàn", weight: 8.1,
      desc: "Phòng chống prompt injection, kiểm soát input/output không tin cậy, áp dụng guardrail, xử lý dữ liệu nhạy cảm và các nguyên tắc an toàn khi triển khai ứng dụng Claude." },
    { code: "D8", name: "Tools and MCPs", vi: "Tool & MCP", weight: 10.6,
      desc: "Thiết kế tool tùy biến cho Claude gọi được chính xác, nguyên lý Model Context Protocol (MCP server/client), kết nối nguồn dữ liệu/dịch vụ ngoài qua MCP." }
  ];
  var DOMAIN_BY_CODE = {};
  DOMAINS.forEach(function (d) { DOMAIN_BY_CODE[d.code] = d; });

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function pickRandom(arr, n) { return shuffle(arr).slice(0, Math.min(n, arr.length)); }

  function scoreTo1000(correct, total) { return total ? Math.round((correct / total) * 1000) : 0; }

  /* fresh, empty answer-selection state for a question */
  function newSel(q) {
    // .fill(undefined) matters: `new Array(n)` alone creates sparse holes, which
    // Array#every() silently skips — that would make selComplete() wrongly report
    // "complete" on an untouched yesno/match question. .fill() makes the slots real.
    if (q.kind === "choice") return new Set();
    if (q.kind === "yesno") return new Array(q.statements.length).fill(undefined);
    if (q.kind === "match") return new Array(q.rows.length).fill(undefined);
    return null;
  }

  function selComplete(q, sel) {
    if (!sel) return false;
    if (q.kind === "choice") return sel.size === q.need;
    if (q.kind === "yesno" || q.kind === "match") return sel.length > 0 && sel.every(function (v) { return v !== undefined; });
    return false;
  }

  function isCorrect(q, sel) {
    if (q.kind === "choice") return q.options.every(function (o, i) { return o.correct === sel.has(i); });
    if (q.kind === "yesno") return q.statements.every(function (s, i) { return (s.correct ? "Y" : "N") === sel[i]; });
    if (q.kind === "match") return q.rows.every(function (r, i) { return r.correctIdx === sel[i]; });
    return false;
  }

  function section(cls, title, html, open) {
    if (!html) return "";
    return '<details class="sec ' + cls + '" ' + (open ? "open" : "") + '><summary>' + title + '</summary><div class="body">' + html + '</div></details>';
  }

  /* Renders the answer-area HTML (options/statements/match rows) for a question.
     sel: Set (choice) or Array (yesno/match). answered: bool (locked + graded view).
     Options always render in their original data order — never shuffled — because the
     analysis/answer/wrong explanation text references each option by its fixed letter (A/B/C…). */
  function renderAnswerHtml(q, sel, answered) {
    var body = "", need = "";
    if (q.kind === "choice") {
      var opts = q.options.map(function (o, oi) {
        var cls = "opt" + (q.need > 1 ? " multi" : "");
        var tag = "";
        if (answered) {
          if (o.correct && sel.has(oi)) { cls += " right"; tag = "✓ Đúng"; }
          else if (!o.correct && sel.has(oi)) { cls += " wrong"; tag = "✗ Bạn chọn"; }
          else if (o.correct) { cls += " right missed"; tag = "✓ Đáp án đúng"; }
        } else if (sel.has(oi)) cls += " sel";
        return '<div class="' + cls + '" data-oi="' + oi + '" role="' + (q.need > 1 ? "checkbox" : "radio") + '" aria-checked="' + sel.has(oi) + '" tabindex="0">' +
          '<span class="key">' + OPT_LETTERS[oi] + '</span><span class="txt">' + o.html + (tag ? '<span class="tag">' + tag + '</span>' : "") + '</span></div>';
      }).join("");
      body = '<div class="opts">' + opts + '</div>';
      need = q.need > 1 ? "Chọn " + q.need + " đáp án" : "Chọn 1 đáp án";
    } else if (q.kind === "yesno") {
      var rows1 = q.statements.map(function (s, i) {
        var rowCls = "rowitem";
        if (answered) rowCls += (s.correct ? "Y" : "N") === sel[i] ? " ok" : " bad";
        function mk(val, label) {
          var cls = "pill";
          if (!answered) { if (sel[i] === val) cls += " sel"; }
          else {
            var isCorrectVal = (s.correct ? "Y" : "N") === val;
            if (sel[i] === val && isCorrectVal) cls += " right";
            else if (sel[i] === val && !isCorrectVal) cls += " wrong";
            else if (isCorrectVal) cls += " correctHint";
          }
          return '<button class="' + cls + '" data-i="' + i + '" data-v="' + val + '" ' + (answered ? "disabled" : "") + '>' + label + '</button>';
        }
        return '<div class="' + rowCls + '"><div class="rtxt"><span class="rlabel">' + ROW_LETTERS[i] + '.</span>' + s.html + '</div>' +
          '<div class="pillgroup">' + mk("Y", "Có") + mk("N", "Không") + '</div></div>';
      }).join("");
      body = '<div class="rowlist">' + rows1 + '</div>';
      need = "Đánh giá Có/Không cho " + q.statements.length + " phát biểu";
    } else if (q.kind === "match") {
      var rows2 = q.rows.map(function (r, i) {
        var rowCls = "rowitem";
        if (answered) rowCls += r.correctIdx === sel[i] ? " ok" : " bad";
        var pills = q.groups.map(function (g, gi) {
          var cls = "pill";
          if (!answered) { if (sel[i] === gi) cls += " sel"; }
          else {
            if (sel[i] === gi && gi === r.correctIdx) cls += " right";
            else if (sel[i] === gi && gi !== r.correctIdx) cls += " wrong";
            else if (gi === r.correctIdx) cls += " correctHint";
          }
          return '<button class="' + cls + '" data-i="' + i + '" data-v="' + gi + '" ' + (answered ? "disabled" : "") + '>' + g.html + '</button>';
        }).join("");
        return '<div class="' + rowCls + '"><div class="rtxt"><span class="rlabel">' + ROW_LETTERS[i] + '.</span>' + r.html + '</div>' +
          '<div class="pillgroup">' + pills + '</div></div>';
      }).join("");
      body = '<div class="rowlist">' + rows2 + '</div>';
      need = "Ghép mỗi dòng (" + q.rows.length + ") với 1 nhóm";
    }
    return { body: body, need: need };
  }

  /* Wires click/keyboard handlers for the answer area rendered by renderAnswerHtml.
     onChange() is called after every toggle (sel is mutated in place). */
  function bindAnswerEvents(container, q, sel, locked, onChange) {
    if (locked) return;
    if (q.kind === "choice") {
      container.querySelectorAll(".opt").forEach(function (el) {
        el.onclick = function () { toggleChoice(q, sel, +el.dataset.oi); onChange(); };
        el.onkeydown = function (e) { if (e.key === " ") { e.preventDefault(); toggleChoice(q, sel, +el.dataset.oi); onChange(); } };
      });
    } else if (q.kind === "yesno" || q.kind === "match") {
      container.querySelectorAll(".pill").forEach(function (el) {
        el.onclick = function () {
          var v = q.kind === "match" ? +el.dataset.v : el.dataset.v;
          sel[+el.dataset.i] = v;
          onChange();
        };
      });
    }
  }
  function toggleChoice(q, sel, oi) {
    if (q.need === 1) { sel.clear(); sel.add(oi); }
    else if (sel.has(oi)) sel.delete(oi);
    else { if (sel.size >= q.need) return; sel.add(oi); }
  }

  global.CCDVF = {
    OPT_LETTERS: OPT_LETTERS, ROW_LETTERS: ROW_LETTERS, KIND_LABEL: KIND_LABEL,
    DOMAINS: DOMAINS, DOMAIN_BY_CODE: DOMAIN_BY_CODE,
    shuffle: shuffle, pickRandom: pickRandom, scoreTo1000: scoreTo1000,
    newSel: newSel, selComplete: selComplete, isCorrect: isCorrect,
    section: section, renderAnswerHtml: renderAnswerHtml, bindAnswerEvents: bindAnswerEvents
  };
})(window);
