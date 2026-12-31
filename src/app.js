
import { clamp, riceScore, iceScore, MAX_REACH } from "./logic.js";
var FREE_LIMIT = 6;
var FULL_PRICE_INR = 499;
var ENQUIRY_URL = "mailto:ronee@productbyronee.me?subject=Enquiry%3A%20Product%20Roadmap%20Prioritiser%20%E2%80%94%20%E2%82%B9499%20Full&body=Hi%20Ronee%2C%0A%0AI%20would%20like%20to%20enquire%20about%20Product%20Roadmap%20Prioritiser%20%28%E2%82%B9499%20Full%29.%20Please%20share%20next%20steps.%20I%20understand%20this%20is%20enquiry%20only%20right%20now%20and%20I%20should%20not%20pay%20yet.%0A%0AName%3A%0AEmail%3A%0ADetails%3A";
var ENQUIRY_NOTE = "Roadmap Prioritiser Full – your@email.com";
/* Existing-buyer activation codes remain valid; new payments are paused (fail-closed).
   Only hashes of the current code live here; rotate by replacing both. */
var ACTIVATION_HASHES = ["eaf90445", "64765de2"];
var LS_ITEMS = "roadmap-prioritiser:items:v1";
var LS_FULL = "roadmap-prioritiser:full:v1";
var LS_THEME = "roadmap-prioritiser:theme:v1";
var LS_FW = "roadmap-prioritiser:framework:v1";

function scoreOf(item, framework) { return framework === "ice" ? iceScore(item) : riceScore(item); }
function bucketFor(rankIndex, total) {
  if (total <= 1) return "now";
  var third = Math.ceil(total / 3);
  if (rankIndex < third) return "now";
  if (rankIndex < third * 2) return "next";
  return "later";
}
function rankItems(items, framework) {
  return items.map(function (item) {
    var copy = {}; for (var k in item) copy[k] = item[k];
    copy.score = scoreOf(item, framework);
    return copy;
  }).sort(function (a, b) { return b.score - a.score || String(a.name).localeCompare(String(b.name)); })
    .map(function (item, i, arr) { item.rank = i + 1; item.bucket = bucketFor(i, arr.length); return item; });
}
function fmtScore(score, framework) {
  if (framework === "ice") return score.toFixed(1);
  if (score >= 100) return String(Math.round(score));
  if (score >= 10) return score.toFixed(1);
  return score.toFixed(2);
}
function escapeHtml(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function csvCell(s) { return '"' + String(s == null ? "" : s).replace(/"/g, '""') + '"'; }
function toCsv(ranked, framework) {
  var head = framework === "ice"
    ? ["Rank", "Initiative", "Bucket", "ICE score", "Impact", "Confidence", "Ease", "Notes"]
    : ["Rank", "Initiative", "Bucket", "RICE score", "Reach", "Impact", "Confidence %", "Effort (person-weeks)", "Notes"];
  var lines = [head.map(csvCell).join(",")];
  ranked.forEach(function (it) {
    var row = framework === "ice"
      ? [it.rank, it.name, it.bucket, fmtScore(it.score, framework), it.iceImpact, it.iceConfidence, it.iceEase, it.notes || ""]
      : [it.rank, it.name, it.bucket, fmtScore(it.score, framework), it.reach, it.impact, it.confidence, it.effort, it.notes || ""];
    lines.push(row.map(csvCell).join(","));
  });
  return lines.join("\r\n") + "\r\n";
}
function toMarkdown(ranked, framework) {
  var label = framework === "ice" ? "ICE" : "RICE";
  var lines = ["# Ranked roadmap (" + label + ")", "",
    "| Rank | Initiative | Bucket | " + label + " score |", "| --- | --- | --- | --- |"];
  ranked.forEach(function (it) {
    lines.push("| " + it.rank + " | " + String(it.name).replace(/\|/g, "\\|") + " | " +
      it.bucket + " | " + fmtScore(it.score, framework) + " |");
  });
  return lines.join("\n") + "\n";
}
function codeHashes(code) {
  var s = String(code || "").trim().toUpperCase();
  var h1 = 5381, h2 = 0, i, c;
  for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); h1 = (((h1 * 33) ^ c) >>> 0); }
  for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); h2 = ((c + h2 * 65599) >>> 0); }
  return [h1.toString(16), h2.toString(16)];
}
function isValidActivationCode(code) {
  var h = codeHashes(code);
  return h[0] === ACTIVATION_HASHES[0] && h[1] === ACTIVATION_HASHES[1];
}
function sampleItems() {
  return [
    { id: "s1", name: "One-click enquiry", notes: "Cuts drop-off at payment", reach: 5000, impact: 2, confidence: 80, effort: 6, iceImpact: 9, iceConfidence: 8, iceEase: 5 },
    { id: "s2", name: "Saved payment methods", notes: "Returning users first", reach: 3000, impact: 1, confidence: 90, effort: 3, iceImpact: 7, iceConfidence: 9, iceEase: 7 },
    { id: "s3", name: "AI support copilot", notes: "Needs data review", reach: 8000, impact: 3, confidence: 50, effort: 16, iceImpact: 10, iceConfidence: 5, iceEase: 3 },
    { id: "s4", name: "Dark mode polish", notes: "Frequent request, low reach", reach: 1200, impact: 0.5, confidence: 100, effort: 2, iceImpact: 4, iceConfidence: 10, iceEase: 8 }
  ];
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { FREE_LIMIT: FREE_LIMIT, FULL_PRICE_INR: FULL_PRICE_INR, ENQUIRY_URL: ENQUIRY_URL,
    riceScore: riceScore, iceScore: iceScore, rankItems: rankItems, bucketFor: bucketFor,
    toCsv: toCsv, toMarkdown: toMarkdown, escapeHtml: escapeHtml, isValidActivationCode: isValidActivationCode };
}

if (typeof document !== "undefined") {
  var $ = function (id) { return document.getElementById(id); };
  var items = [];
  var framework = "rice";
  var isFull = false;
  var editingId = null;
  var toastTimer = null;

  function lsGet(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } }
  function lsSet(key, val) { try { window.localStorage.setItem(key, val); } catch (e) {} }
  function lsDel(key) { try { window.localStorage.removeItem(key); } catch (e) {} }

  function toast(msg) {
    var t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 3200);
  }

  /* Theme */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
    var b = $("theme-toggle");
    b.textContent = theme === "dark" ? "Light" : "Dark";
    b.setAttribute("aria-pressed", String(theme === "dark"));
    b.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }
  var savedTheme = lsGet(LS_THEME);
  applyTheme(savedTheme === "dark" || savedTheme === "light" ? savedTheme
    : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  $("theme-toggle").addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next); lsSet(LS_THEME, next); lsSet("roadmap-prioritiser:theme", next);
  });

  /* State */
  function saveItems() { lsSet(LS_ITEMS, JSON.stringify(items)); }
  function loadState() {
    isFull = lsGet(LS_FULL) === "1";
    framework = lsGet(LS_FW) === "ice" ? "ice" : "rice";
    var raw = lsGet(LS_ITEMS);
    if (raw) {
      try { var parsed = JSON.parse(raw); if (Array.isArray(parsed)) items = parsed; } catch (e) { items = []; }
    } else {
      items = sampleItems(); saveItems();
    }
  }

  function readForm() {
    return {
      name: $("f-name").value.trim(),
      notes: $("f-notes").value.trim(),
      reach: clamp($("f-reach").value, 0, MAX_REACH),
      impact: clamp($("f-impact").value, 0.25, 3),
      confidence: clamp($("f-confidence").value, 1, 100),
      effort: clamp($("f-effort").value, 0.1, MAX_REACH),
      iceImpact: clamp($("f-ice-impact").value, 1, 10),
      iceConfidence: clamp($("f-ice-confidence").value, 1, 10),
      iceEase: clamp($("f-ice-ease").value, 1, 10)
    };
  }
  function updatePreview() {
    var draft = readForm();
    $("preview-score").textContent = fmtScore(scoreOf(draft, framework), framework);
    $("preview-label").textContent = (framework === "ice" ? "ICE score (out of 10)" : "RICE score") + " for this item";
    var rawReach = Number($("f-reach").value);
    $("clamp-note").textContent = Number.isFinite(rawReach) && (rawReach > MAX_REACH || rawReach < 0)
      ? "Reach was limited to 0 to 10,00,000 people a quarter for this planner, so the score uses " + draft.reach.toLocaleString("en-IN") + "."
      : "Reach is limited to 0 to 10,00,000 people a quarter in this planner.";
  }
  function setFramework(fw) {
    framework = fw; lsSet(LS_FW, fw);
    $("fw-rice").setAttribute("aria-pressed", fw === "rice" ? "true" : "false");
    $("fw-ice").setAttribute("aria-pressed", fw === "ice" ? "true" : "false");
    $("rice-fields").hidden = fw !== "rice";
    $("ice-fields").hidden = fw !== "ice";
    updatePreview(); render();
  }
  $("fw-rice").addEventListener("click", function () { setFramework("rice"); });
  $("fw-ice").addEventListener("click", function () { setFramework("ice"); });
  ["f-name", "f-notes", "f-reach", "f-impact", "f-confidence", "f-effort",
   "f-ice-impact", "f-ice-confidence", "f-ice-ease"].forEach(function (id) {
    $(id).addEventListener("input", updatePreview);
    $(id).addEventListener("change", updatePreview);
  });

  function resetForm() {
    editingId = null;
    $("item-form").reset();
    $("f-reach").value = 1000; $("f-impact").value = "2"; $("f-confidence").value = 80; $("f-effort").value = 4;
    $("f-ice-impact").value = 8; $("f-ice-confidence").value = 7; $("f-ice-ease").value = 6;
    $("submit-btn").textContent = "Add to roadmap";
    $("cancel-edit").hidden = true;
    $("add-heading").textContent = "Add an initiative";
    updatePreview();
  }
  $("cancel-edit").addEventListener("click", resetForm);

  function openPayDialog() {
    $("pay-note").textContent = ENQUIRY_NOTE;
    var d = $("pay-dialog");
    if (typeof d.showModal === "function") { if (!d.open) d.showModal(); }
    else { d.setAttribute("open", ""); }
  }
  $("buy-full").addEventListener("click", function () {
    if (isFull) { toast("Full is already active in this browser."); return; }
    openPayDialog();
  });
  $("pay-close").addEventListener("click", function () { $("pay-dialog").close(); });
  $("copy-note").addEventListener("click", function () {
    var done = function () { toast("Enquiry note copied — add your email in place of your@email.com."); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ENQUIRY_NOTE).then(done, function () { toast("Copy failed — type the note exactly as shown."); });
    } else { toast("Type the note exactly as shown on enquiry contact."); }
  });

  $("activate-btn").addEventListener("click", function () {
    var code = $("activation-code").value;
    if (isValidActivationCode(code)) {
      isFull = true; lsSet(LS_FULL, "1");
      $("activation-code").value = "";
      $("activate-msg").textContent = "Full activated — unlimited items and exports are unlocked in this browser.";
      toast("Full activated. Unlimited items + exports unlocked.");
      render();
    } else {
      $("activate-msg").textContent = "That code did not match. Check for typos, or check the code from your original ₹499 purchase (existing buyers only; new payments are paused).";
    }
  });

  $("item-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var draft = readForm();
    if (!draft.name) { toast("Give the initiative a name first."); $("f-name").focus(); return; }
    if (editingId) {
      items = items.map(function (it) {
        if (it.id !== editingId) return it;
        var merged = {}; for (var k in it) merged[k] = it[k];
        for (var j in draft) merged[j] = draft[j];
        return merged;
      });
      toast("“" + draft.name + "” updated and re-ranked.");
    } else {
      if (!isFull && items.length >= FREE_LIMIT) {
        toast("Free limit reached (" + FREE_LIMIT + " items). Unlock Full for unlimited items.");
        openPayDialog();
        return;
      }
      draft.id = "i" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
      items.push(draft);
      toast("“" + draft.name + "” added to the ranked roadmap.");
    }
    saveItems(); resetForm(); render();
  });

  function startEdit(id) {
    var it = null;
    items.forEach(function (x) { if (x.id === id) it = x; });
    if (!it) return;
    editingId = id;
    $("f-name").value = it.name || ""; $("f-notes").value = it.notes || "";
    $("f-reach").value = it.reach; $("f-impact").value = String(it.impact);
    $("f-confidence").value = it.confidence; $("f-effort").value = it.effort;
    $("f-ice-impact").value = it.iceImpact; $("f-ice-confidence").value = it.iceConfidence;
    $("f-ice-ease").value = it.iceEase;
    $("submit-btn").textContent = "Save changes";
    $("cancel-edit").hidden = false;
    $("add-heading").textContent = "Edit initiative";
    updatePreview();
    $("tool").scrollIntoView({ behavior: "smooth", block: "start" });
    $("f-name").focus();
  }
  function removeItem(id) {
    var gone = null;
    items = items.filter(function (x) { if (x.id === id) gone = x; return x.id !== id; });
    if (editingId === id) resetForm();
    saveItems(); render();
    if (gone) toast("Removed “" + gone.name + "”.");
  }

  function render() {
    var ranked = rankItems(items, framework);
    var counts = { now: 0, next: 0, later: 0 };
    ranked.forEach(function (it) { counts[it.bucket]++; });
    $("stat-total").textContent = ranked.length;
    $("stat-now").textContent = counts.now;
    $("stat-next").textContent = counts.next;
    $("stat-later").textContent = counts.later;

    var top = ranked[0];
    $("top-pick").hidden = !top;
    if (top) {
      $("top-pick-name").textContent = top.name;
      $("top-pick-score").textContent = (framework === "ice" ? "ICE " : "RICE ") + fmtScore(top.score, framework);
    }
    $("empty-state").hidden = ranked.length > 0;
    var max = top ? Math.max(top.score, 0.0001) : 1;
    $("ranked-list").innerHTML = ranked.map(function (it) {
      var chips = framework === "ice"
        ? "<span class=\"chip\">Impact " + escapeHtml(it.iceImpact) + "</span>" +
          "<span class=\"chip\">Confidence " + escapeHtml(it.iceConfidence) + "</span>" +
          "<span class=\"chip\">Ease " + escapeHtml(it.iceEase) + "</span>"
        : "<span class=\"chip\">Reach " + escapeHtml(it.reach) + "</span>" +
          "<span class=\"chip\">Impact " + escapeHtml(it.impact) + "</span>" +
          "<span class=\"chip\">Confidence " + escapeHtml(it.confidence) + "%</span>" +
          "<span class=\"chip\">Effort " + escapeHtml(it.effort) + " pw</span>";
      return "<li class=\"item bucket-" + it.bucket + "\">" +
        "<div class=\"item-top\"><div class=\"rank\">" + it.rank + "</div>" +
        "<div class=\"item-main\"><div class=\"item-name\">" + escapeHtml(it.name) + "</div>" +
        (it.notes ? "<div class=\"item-notes\">" + escapeHtml(it.notes) + "</div>" : "") +
        "<div class=\"item-meta\"><span class=\"chip bucket-" + it.bucket + "\">" +
          it.bucket.charAt(0).toUpperCase() + it.bucket.slice(1) + "</span>" + chips + "</div></div>" +
        "<div class=\"item-score\"><div class=\"s\">" + fmtScore(it.score, framework) + "</div>" +
        "<div class=\"u\">" + (framework === "ice" ? "ICE / 10" : "RICE") + "</div></div></div>" +
        "<div class=\"bar\" aria-hidden=\"true\"><i style=\"width:" + Math.max(2, Math.round(it.score / max * 100)) + "%\"></i></div>" +
        "<div class=\"item-actions\">" +
        "<button type=\"button\" class=\"btn small\" data-edit=\"" + escapeHtml(it.id) + "\">Edit</button>" +
        "<button type=\"button\" class=\"btn small\" data-remove=\"" + escapeHtml(it.id) + "\">Remove</button>" +
        "</div></li>";
    }).join("");

    Array.prototype.forEach.call(document.querySelectorAll("[data-edit]"), function (btn) {
      btn.addEventListener("click", function () { startEdit(btn.getAttribute("data-edit")); });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-remove]"), function (btn) {
      btn.addEventListener("click", function () { removeItem(btn.getAttribute("data-remove")); });
    });

    if (isFull) {
      $("limit-note").innerHTML = "<strong>Full active.</strong> Unlimited initiatives and exports unlocked in this browser.";
      $("export-note").textContent = "Full active — exports unlocked. Your items are saved only in this browser on this device.";
      $("full-status").textContent = "Full is active in this browser. Thank you!";
      $("buy-full").textContent = "Full active ✓";
    } else {
      var left = Math.max(0, FREE_LIMIT - items.length);
      $("limit-note").innerHTML = "Free plan: <strong>" + items.length + " of " + FREE_LIMIT + "</strong> items used" +
        (left > 0 ? " (" + left + " left)." : ". Unlock Full (₹499) for unlimited items and exports.");
    }
  }

  function requireFull(action) {
    if (isFull) return true;
    toast(action + " is part of Full (₹499 one-time).");
    openPayDialog();
    return false;
  }
  $("export-csv").addEventListener("click", function () {
    if (!requireFull("CSV export")) return;
    if (!items.length) { toast("Add at least one initiative first."); return; }
    var blob = new Blob([toCsv(rankItems(items, framework), framework)], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ranked-roadmap-" + framework + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    toast("Ranked roadmap downloaded as CSV.");
  });
  $("export-md").addEventListener("click", function () {
    if (!requireFull("Markdown export")) return;
    if (!items.length) { toast("Add at least one initiative first."); return; }
    var md = toMarkdown(rankItems(items, framework), framework);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(md).then(
        function () { toast("Ranked roadmap copied as Markdown."); },
        function () { toast("Copy failed in this browser — use CSV export instead."); });
    } else { toast("Clipboard unavailable here — use CSV export instead."); }
  });
  $("export-print").addEventListener("click", function () {
    if (!requireFull("Print / PDF")) return;
    window.print();
  });
  $("clear-all").addEventListener("click", function () {
    if (!items.length) { toast("The list is already empty."); return; }
    if (!window.confirm("Remove all " + items.length + " initiatives from this device? This cannot be undone.")) return;
    items = []; resetForm(); saveItems(); render();
    toast("Roadmap cleared.");
  });
  $("load-samples").addEventListener("click", function () {
    var samples = sampleItems().filter(function (s) {
      return !items.some(function (x) { return x.name === s.name; });
    });
    if (!samples.length) { toast("Sample items are already in your list."); return; }
    if (!isFull && items.length + samples.length > FREE_LIMIT) {
      toast("Samples would exceed the free limit of " + FREE_LIMIT + " items.");
      openPayDialog(); return;
    }
    items = items.concat(samples); saveItems(); render();
    toast("Sample initiatives added — edit or remove them freely.");
  });

  loadState();
  setFramework(framework);
  resetForm();
  render();
}
