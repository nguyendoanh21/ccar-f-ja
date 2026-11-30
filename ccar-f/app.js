/* CCAR-F shared quiz engine — choice-kind only (this cert's bank has no yesno/match questions),
   reused by domain.html and exam.html so both share the same rendering/grading/explanation logic. */
(function (global) {
  "use strict";

  var OPT_LETTERS = "ABCDE";

  var DOMAINS = [
    { code: "D1", name: "Agentic Architecture & Orchestration", vi: "Kiến trúc & điều phối agent", weight: 27,
      desc: "Workflow vs agent, task decomposition, orchestrator-subagent, khi nào dùng pattern nào." },
    { code: "D2", name: "Tool Design & MCP Integration", vi: "Thiết kế tool & tích hợp MCP", weight: 18,
      desc: "Model Context Protocol, thiết kế tool cho agent, error handling, least-privilege permission." },
    { code: "D3", name: "Claude Code Configuration & Workflows", vi: "Cấu hình & quy trình Claude Code", weight: 20,
      desc: "CLAUDE.md, .claude/rules, slash command, skill, plan mode, CLI cho CI/CD." },
    { code: "D4", name: "Prompt Engineering & Structured Output", vi: "Kỹ thuật prompt & structured output", weight: 20,
      desc: "System prompt, JSON schema, tool_choice, kỹ thuật ép định dạng output đáng tin cậy." },
    { code: "D5", name: "Context Management & Reliability", vi: "Quản lý ngữ cảnh & độ tin cậy", weight: 15,
      desc: "Context window, compact/memory, retry/fallback, giám sát và vận hành production." }
  ];
  var DOMAIN_BY_CODE = {};
  DOMAINS.forEach(function (d) { DOMAIN_BY_CODE[d.code] = d; });

  var SCENARIOS = [
    { id: 1, title: "Customer Support Resolution Agent",
      desc: "You are building a customer support resolution agent with the Claude Agent SDK. It handles high-ambiguity requests (returns, billing disputes, account issues) via custom MCP tools — get_customer, lookup_order, process_refund, escalate_to_human — targeting 80%+ first-contact resolution while knowing when to escalate." },
    { id: 2, title: "Code Generation with Claude Code",
      desc: "Your team uses Claude Code for code generation, refactoring, debugging, and documentation, integrated into daily development with custom slash commands and CLAUDE.md configuration — and you must judge when plan mode beats direct execution." },
    { id: 3, title: "Multi-Agent Research System",
      desc: "A coordinator agent built on the Claude Agent SDK delegates to specialized subagents — web search, document analysis, synthesis, and report generation — to research topics and produce comprehensive, cited reports." },
    { id: 4, title: "Developer Productivity with Claude",
      desc: "You are building developer productivity tooling on the Claude Agent SDK: helping engineers explore unfamiliar codebases, understand legacy systems, generate boilerplate, and automate repetitive tasks — using the built-in tools (Read, Write, Edit, Bash, Grep, Glob) plus MCP servers." },
    { id: 5, title: "Claude Code for Continuous Integration",
      desc: "You are integrating Claude Code into a CI/CD pipeline for automated code review, test generation, and pull-request feedback — designing prompts that produce actionable findings while minimizing false positives." },
    { id: 6, title: "Structured Data Extraction",
      desc: "You are building a structured data extraction system: pulling information from unstructured documents, validating output against JSON schemas, handling edge cases gracefully, and integrating with downstream systems." }
  ];
  var SCENARIO_BY_ID = {};
  SCENARIOS.forEach(function (s) { SCENARIO_BY_ID[s.id] = s; });

  function renderScenarioBanner(q) {
    if (q.scenario === undefined) return "";
    var s = SCENARIO_BY_ID[q.scenario];
    if (!s) return "";
    return '<div class="scenario-banner"><b>Scenario ' + s.id + ': ' + s.title + '</b>' + s.desc + '</div>';
  }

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

  global.CCARF = {
    OPT_LETTERS: OPT_LETTERS,
    DOMAINS: DOMAINS, DOMAIN_BY_CODE: DOMAIN_BY_CODE,
    SCENARIOS: SCENARIOS, SCENARIO_BY_ID: SCENARIO_BY_ID, renderScenarioBanner: renderScenarioBanner,
    shuffle: shuffle, pickRandom: pickRandom, scoreTo1000: scoreTo1000,
    newSel: newSel, selComplete: selComplete, isCorrect: isCorrect,
    section: section, renderAnswerHtml: renderAnswerHtml, bindAnswerEvents: bindAnswerEvents
  };
})(window);
