/* CCAO-F shared quiz engine — choice-kind only (this cert's bank has no yesno/match questions),
   reused by domain.html and exam.html so both share the same rendering/grading/explanation logic. */
(function (global) {
  "use strict";

  var OPT_LETTERS = "ABCDE";

  var DOMAINS = [
    { code: "D1", name: "Prompting & Task Execution", vi: "Viết prompt & thực thi task", weight: 14,
      desc: "Role-Context-Goal-Constraints-Format, task decomposition, iteration/steering, xử lý context drift trong chat dài." },
    { code: "D2", name: "Output Evaluation & Validation", vi: "Đánh giá & xác thực output", weight: 21,
      desc: "Accuracy/Completeness/Relevance, phát hiện hallucination, đối chiếu nguồn xung đột, HITL & escalation." },
    { code: "D3", name: "Product & Model Selection", vi: "Chọn sản phẩm & model", weight: 12,
      desc: "Chọn model (Haiku/Sonnet/Opus/Fable) theo trade-off, chọn plan (Free/Pro/Team/Enterprise), tính năng Claude.ai." },
    { code: "D4", name: "Workflow Integration & Solution Design", vi: "Tích hợp workflow & thiết kế giải pháp", weight: 16,
      desc: "Automate/Augment/Human-Only, AI Fluency Framework (4D), requirements analysis, tối ưu bottleneck, quản lý kỳ vọng stakeholder." },
    { code: "D5", name: "Configuration & Knowledge Management", vi: "Cấu hình & quản lý kiến thức", weight: 12,
      desc: "Project setup & custom instructions, project knowledge, context window, connectors, tránh context bleed." },
    { code: "D6", name: "Governance, Risk & Responsible Use", vi: "Quản trị, rủi ro & sử dụng có trách nhiệm", weight: 15,
      desc: "Xử lý PII/dữ liệu nhạy cảm, tuân thủ policy, use-case assessment, prompt injection, third-party Skills." },
    { code: "D7", name: "Troubleshooting & Optimization", vi: "Xử lý sự cố & tối ưu", weight: 10,
      desc: "Diagnostic sequence, symptom → root cause → fix, iteration rules, feedback loop." }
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

  /* fresh, empty answer-selection state for a question (always a Set — choice-kind only) */
  function newSel() { return new Set(); }

  function selComplete(q, sel) { return !!sel && sel.size === q.need; }

  function isCorrect(q, sel) {
    return q.options.every(function (o, i) { return o.correct === sel.has(i); });
  }

  function section(cls, title, html, open) {
    if (!html) return "";
    return '<details class="sec ' + cls + '" ' + (open ? "open" : "") + '><summary>' + title + '</summary><div class="body">' + html + '</div></details>';
  }

  /* Options always render in their original data order — never shuffled — because the
     answer/wrong explanation text references each option by its fixed letter (A/B/C…). */
  function renderAnswerHtml(q, sel, answered) {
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
    var body = '<div class="opts">' + opts + '</div>';
    var need = q.need > 1 ? "Chọn " + q.need + " đáp án" : "Chọn 1 đáp án";
    return { body: body, need: need };
  }

  function bindAnswerEvents(container, q, sel, locked, onChange) {
    if (locked) return;
    container.querySelectorAll(".opt").forEach(function (el) {
      el.onclick = function () { toggleChoice(q, sel, +el.dataset.oi); onChange(); };
      el.onkeydown = function (e) { if (e.key === " ") { e.preventDefault(); toggleChoice(q, sel, +el.dataset.oi); onChange(); } };
    });
  }
  function toggleChoice(q, sel, oi) {
    if (q.need === 1) { sel.clear(); sel.add(oi); }
    else if (sel.has(oi)) sel.delete(oi);
    else { if (sel.size >= q.need) return; sel.add(oi); }
  }

  global.CCAOF = {
    OPT_LETTERS: OPT_LETTERS,
    DOMAINS: DOMAINS, DOMAIN_BY_CODE: DOMAIN_BY_CODE,
    shuffle: shuffle, pickRandom: pickRandom, scoreTo1000: scoreTo1000,
    newSel: newSel, selComplete: selComplete, isCorrect: isCorrect,
    section: section, renderAnswerHtml: renderAnswerHtml, bindAnswerEvents: bindAnswerEvents
  };
})(window);
