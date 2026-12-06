// Daybreak theme behavior: theme toggle, mobile nav, vita printing, and the
// command-palette search. Plain ES2017, no dependencies.
(function () {
  "use strict";

  var root = document.documentElement;
  var STORAGE_KEY = "theme";

  // ---- Theme ---------------------------------------------------------------
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  function storedTheme() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch (e) {
      return null;
    }
  }

  function applyTheme(theme) {
    if (root.getAttribute("data-theme") !== theme) root.setAttribute("data-theme", theme);
    document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
      button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    });
  }

  function initTheme() {
    applyTheme(storedTheme() || (systemDark.matches ? "dark" : "light"));
    document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
      button.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        try { localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* private mode */ }
        applyTheme(next);
      });
    });
    // Follow live system changes until the visitor makes a choice.
    systemDark.addEventListener("change", function (event) {
      if (!storedTheme()) applyTheme(event.matches ? "dark" : "light");
    });
  }

  // ---- Mobile nav ----------------------------------------------------------
  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;
    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      nav.classList.toggle("is-open", open);
    }
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  // ---- Print ---------------------------------------------------------------
  function initPrint() {
    document.querySelectorAll("[data-print]").forEach(function (button) {
      button.addEventListener("click", function () { window.print(); });
    });
  }

  // ---- Search --------------------------------------------------------------
  var MAX_RESULTS = 12;
  var TYPE_LABELS = { post: "Post", talk: "Talk", publication: "Publication" };

  function escapeHtml(text) {
    return text.replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  var decoder = document.createElement("textarea");
  function decodeEntities(text) {
    if (text.indexOf("&") === -1) return text;
    decoder.innerHTML = text;
    return decoder.value;
  }

  function tokenize(query) {
    return query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(function (t) { return t.length > 0; });
  }

  function countOf(haystack, needle) {
    var count = 0, from = 0, at;
    while ((at = haystack.indexOf(needle, from)) !== -1 && count < 10) {
      count += 1;
      from = at + needle.length;
    }
    return count;
  }

  // Every token must match the title or text; title hits weigh most.
  function score(doc, tokens) {
    var total = 0;
    for (var i = 0; i < tokens.length; i++) {
      var token = tokens[i];
      var inTitle = countOf(doc.titleLower, token);
      var inText = countOf(doc.textLower, token);
      if (!inTitle && !inText) return 0;
      total += inTitle * 10 + inText;
      if (inTitle && new RegExp("(^|[^\\p{L}\\p{N}])" + escapeRegExp(token), "u").test(doc.titleLower)) total += 5;
    }
    return total;
  }

  // Split on matches (the capture group keeps them at odd indexes), then
  // escape each piece so markup in the text can never leak through.
  function highlight(text, tokens) {
    if (!tokens.length) return escapeHtml(text);
    var pattern = tokens
      .map(escapeRegExp)
      .sort(function (a, b) { return b.length - a.length; })
      .join("|");
    return text.split(new RegExp("(" + pattern + ")", "iu")).map(function (part, i) {
      return i % 2 ? "<mark>" + escapeHtml(part) + "</mark>" : escapeHtml(part);
    }).join("");
  }

  function snippet(doc, tokens) {
    var first = -1;
    tokens.forEach(function (token) {
      var at = doc.textLower.indexOf(token);
      if (at !== -1 && (first === -1 || at < first)) first = at;
    });
    var start = Math.max(0, first - 60);
    if (start > 0) {
      var space = doc.text.indexOf(" ", start);
      if (space !== -1 && space < first) start = space + 1;
    }
    var piece = doc.text.slice(start, start + 180);
    return (start > 0 ? "…" : "") + piece + (start + 180 < doc.text.length ? "…" : "");
  }

  // Keep the list varied: no type may take more than PER_TYPE of the slots
  // while other types still have matches; leftover slots go by score.
  var PER_TYPE = 5;
  function pickShown(ranked) {
    var counts = {};
    var picked = [];
    var rest = [];
    ranked.forEach(function (r) {
      var n = counts[r.doc.type] || 0;
      if (n < PER_TYPE && picked.length < MAX_RESULTS) {
        counts[r.doc.type] = n + 1;
        picked.push(r);
      } else {
        rest.push(r);
      }
    });
    picked = picked.concat(rest.slice(0, MAX_RESULTS - picked.length));
    return picked.sort(function (a, b) { return b.score - a.score; });
  }

  function initSearch() {
    var dialog = document.getElementById("search");
    if (!dialog || typeof dialog.showModal !== "function") return;
    var input = document.getElementById("search-input");
    var list = document.getElementById("search-results");
    var status = document.getElementById("search-status");
    var docs = null;
    var loading = null;
    var results = [];
    var active = -1;

    function load() {
      if (loading) return loading;
      status.textContent = "Loading the index…";
      loading = fetch(dialog.getAttribute("data-index"), { credentials: "same-origin" })
        .then(function (response) {
          if (!response.ok) throw new Error("HTTP " + response.status);
          return response.json();
        })
        .then(function (data) {
          docs = data.map(function (doc) {
            var title = decodeEntities(doc.title || "");
            var text = decodeEntities(doc.text || "");
            return {
              type: doc.type, url: doc.url, date: doc.date || "",
              title: title, text: text,
              titleLower: title.toLowerCase(), textLower: text.toLowerCase()
            };
          });
          render();
        })
        .catch(function () {
          loading = null;
          status.textContent = "Search is unavailable right now. Try the blog archive.";
        });
      return loading;
    }

    function setActive(index) {
      var items = list.querySelectorAll("[role=option]");
      if (!items.length) {
        active = -1;
        input.removeAttribute("aria-activedescendant");
        return;
      }
      active = (index + items.length) % items.length;
      items.forEach(function (item, i) {
        item.setAttribute("aria-selected", i === active ? "true" : "false");
      });
      input.setAttribute("aria-activedescendant", items[active].id);
      items[active].scrollIntoView({ block: "nearest" });
    }

    function render() {
      if (!docs) return;
      var query = input.value.trim();
      var tokens = tokenize(query);
      list.innerHTML = "";
      if (!tokens.length) {
        results = [];
        input.setAttribute("aria-expanded", "false");
        status.textContent = "Type to search " + docs.length + " posts, talks, and publications.";
        setActive(-1);
        return;
      }
      results = docs
        .map(function (doc) { return { doc: doc, score: score(doc, tokens) }; })
        .filter(function (r) { return r.score > 0; })
        .sort(function (a, b) { return b.score - a.score || (a.doc.date < b.doc.date ? 1 : -1); });
      var shown = pickShown(results);
      shown.forEach(function (r, i) {
        var doc = r.doc;
        var li = document.createElement("li");
        li.id = "search-result-" + i;
        li.setAttribute("role", "option");
        li.setAttribute("aria-selected", "false");
        li.className = "search-result search-result--" + doc.type;
        li.innerHTML =
          '<a class="search-result__link" href="' + escapeHtml(doc.url) + '" tabindex="-1">' +
          '<span class="search-result__head">' +
          '<span class="badge badge--' + doc.type + '">' + TYPE_LABELS[doc.type] + "</span>" +
          '<span class="search-result__title">' + highlight(doc.title, tokens) + "</span>" +
          '<span class="search-result__date">' + escapeHtml(doc.date) + "</span>" +
          "</span>" +
          '<span class="search-result__snippet">' + highlight(snippet(doc, tokens), tokens) + "</span>" +
          "</a>";
        li.addEventListener("mousemove", function () { if (active !== i) setActive(i); });
        list.appendChild(li);
      });
      input.setAttribute("aria-expanded", shown.length ? "true" : "false");
      status.textContent = results.length
        ? results.length + (results.length === 1 ? " result" : " results") +
          (results.length > shown.length ? ", showing the best " + shown.length : "")
        : "No results for “" + query + "”.";
      setActive(shown.length ? 0 : -1);
    }

    function open() {
      if (dialog.open) return;
      dialog.showModal();
      input.focus();
      input.select();
      if (docs) render(); else load();
    }

    document.querySelectorAll("[data-search-open]").forEach(function (trigger) {
      trigger.setAttribute("role", "button");
      trigger.setAttribute("aria-haspopup", "dialog");
      trigger.addEventListener("click", function (event) {
        event.preventDefault();
        open();
      });
    });

    document.addEventListener("keydown", function (event) {
      var key = event.key;
      if ((event.metaKey || event.ctrlKey) && !event.altKey && key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.open) dialog.close(); else open();
        return;
      }
      if (key === "/" && !dialog.open && !event.metaKey && !event.ctrlKey && !event.altKey) {
        var target = event.target;
        var editable = target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
        if (!editable) {
          event.preventDefault();
          open();
        }
      }
    });

    input.addEventListener("input", render);
    input.addEventListener("keydown", function (event) {
      // A search field would spend the first Esc clearing itself; close now.
      if (event.key === "Escape") {
        event.preventDefault();
        dialog.close();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive(active + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive(active - 1);
      } else if (event.key === "Enter") {
        var item = active >= 0 ? list.querySelectorAll("[role=option]")[active] : null;
        if (item) {
          event.preventDefault();
          window.location.href = item.querySelector("a").href;
        }
      }
    });

    // A click on the backdrop (outside the panel) closes the dialog.
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  }

  function init() {
    initTheme();
    initNav();
    initPrint();
    initSearch();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
