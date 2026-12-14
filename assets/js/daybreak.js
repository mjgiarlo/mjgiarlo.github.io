// Daybreak theme behavior: theme toggle, mobile nav, vita printing, the
// sticky page header, the GitHub activity tile's stale check, and the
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

  // The visitor's explicit choice for this page view. It is kept here as well
  // as in localStorage, so the choice holds even when storage is unavailable.
  var chosenTheme = null;

  function initTheme() {
    chosenTheme = storedTheme();
    applyTheme(chosenTheme || (systemDark.matches ? "dark" : "light"));
    document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
      button.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        chosenTheme = next;
        try { localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* private mode */ }
        applyTheme(next);
      });
    });
    // Follow live system changes until the visitor makes a choice.
    systemDark.addEventListener("change", function (event) {
      if (!chosenTheme && !storedTheme()) applyTheme(event.matches ? "dark" : "light");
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

  // ---- Sticky page header ----------------------------------------------------
  // On wide, tall-enough screens the whole page header (title, lede, and the
  // blog's year chips or the vita's section chips) sticks under the site
  // header; CSS does the sticking (_content.scss). Here: mark it .is-stuck
  // once stuck (CSS draws a hairline and shadow), and publish its height as
  // --sticky-h, so anchor targets (#talk-…, vita sections) land below it
  // instead of under it.
  var STICKY_QUERY = "(min-width: 760px) and (min-height: 760px)";

  function initStickyHeader() {
    var header = document.querySelector(".page-header");
    var siteHeader = document.querySelector(".site-header");
    if (!header || !siteHeader || !("IntersectionObserver" in window)) return;
    var wide = window.matchMedia(STICKY_QUERY);

    // A hairline just above the header: once it scrolls under the site
    // header, the page header is stuck.
    var sentinel = document.createElement("div");
    sentinel.className = "page-header__sentinel";
    sentinel.setAttribute("aria-hidden", "true");
    header.parentNode.insertBefore(sentinel, header);

    // The header's height (the same stuck or not). CSSOM writes are
    // allowed by the CSP.
    function measure() {
      if (!wide.matches) {
        root.style.removeProperty("--sticky-h");
        return;
      }
      root.style.setProperty("--sticky-h", header.offsetHeight + "px");
    }

    // The observer's margin is the site header's rendered height, which
    // changes when the window crosses a zoom breakpoint (_base.scss), so
    // resizing re-observes when it changes.
    var observer = null;
    var observedTop = -1;
    function observe() {
      if (observer) observer.disconnect();
      var top = Math.round(siteHeader.getBoundingClientRect().height);
      observedTop = top;
      observer = new IntersectionObserver(function (entries) {
        var entry = entries[entries.length - 1];
        var stuck = wide.matches && !entry.isIntersecting && entry.boundingClientRect.top < top;
        header.classList.toggle("is-stuck", stuck);
      }, { rootMargin: "-" + (top + 1) + "px 0px 0px 0px", threshold: 0 });
      observer.observe(sentinel);
    }

    function refresh() {
      measure();
      observe();
    }

    refresh();
    wide.addEventListener("change", refresh);
    var pending = false;
    window.addEventListener("resize", function () {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(function () {
        pending = false;
        measure();
        if (Math.round(siteHeader.getBoundingClientRect().height) !== observedTop) observe();
      });
    });

    // Arriving at an anchor: the browser scrolled before --sticky-h was set.
    // A malformed fragment (e.g. "#%") is ignored rather than allowed to
    // throw and stop the rest of init (search) from running.
    if (window.location.hash && wide.matches) {
      var id = null;
      try { id = decodeURIComponent(window.location.hash.slice(1)); } catch (e) { id = null; }
      var target = id && document.getElementById(id);
      if (target) window.requestAnimationFrame(function () { target.scrollIntoView({ block: "start" }); });
    }
  }

  // ---- Code blocks -------------------------------------------------------------
  // A code block wider than its column scrolls sideways; make it focusable
  // so keyboard users can scroll it too (WCAG 2.1.1, axe
  // scrollable-region-focusable). Only blocks that actually overflow.
  function initCodeBlocks() {
    var blocks = document.querySelectorAll(".prose pre");
    if (!blocks.length) return;
    function mark() {
      blocks.forEach(function (pre) {
        if (pre.scrollWidth > pre.clientWidth) pre.setAttribute("tabindex", "0");
        else pre.removeAttribute("tabindex");
      });
    }
    mark();
    var pending = false;
    window.addEventListener("resize", function () {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(function () { pending = false; mark(); });
    });
  }

  // ---- GitHub activity tile -------------------------------------------------
  // The tile is built daily; if the deployed data is older than this (by the
  // visitor's clock), it stops claiming to be "this week". No network calls.
  var ACTIVITY_STALE_MS = 3 * 24 * 60 * 60 * 1000;

  function initActivity() {
    var tile = document.querySelector("[data-activity-generated]");
    if (!tile) return;
    var generated = Date.parse(tile.getAttribute("data-activity-generated"));
    if (isNaN(generated) || Date.now() - generated <= ACTIVITY_STALE_MS) return;
    var title = tile.querySelector("[data-activity-title]");
    var note = tile.querySelector("[data-activity-stale]");
    if (title) title.textContent = "Recently on GitHub";
    if (note) note.hidden = false;
    tile.classList.add("tile--stale");
  }

  // ---- Search --------------------------------------------------------------
  var MAX_RESULTS = 12;
  var TYPE_LABELS = { post: "Post", talk: "Talk", publication: "Publication", project: "Project" };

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

  // Plain text for display: decode entities first, then drop any tags the
  // decoding revealed (posts that quoted markup as &lt;tag&gt;).
  function plainText(text) {
    return decodeEntities(text).replace(/<\/?[a-zA-Z][^<>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  // Only same-origin http(s) links may come out of the index. A path that
  // starts with one slash (not "//" or "/\", which browsers read as another
  // host, and with no backslashes or control characters, which URL parsing
  // drops or rewrites) is taken as is; anything else must resolve to this
  // origin.
  function safeUrl(url) {
    if (typeof url !== "string" || url === "") return null;
    if (/^\/(?![\/\\])[^\\\u0000-\u001f\u007f]*$/.test(url)) return url;
    var parsed;
    try {
      parsed = new URL(url, window.location.origin);
    } catch (e) {
      return null;
    }
    if (parsed.origin !== window.location.origin) return null;
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    return parsed.pathname + parsed.search + parsed.hash;
  }

  // search.json groups entries by type, so an empty group cannot break it.
  function flattenIndex(data) {
    if (Array.isArray(data)) return data;
    return [].concat(data.posts || [], data.talks || [], data.publications || [], data.projects || []);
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

  // Every token must match the title, venue, or text; title hits weigh most.
  function score(doc, tokens) {
    var total = 0;
    for (var i = 0; i < tokens.length; i++) {
      var token = tokens[i];
      var inTitle = countOf(doc.titleLower, token);
      var inVenue = countOf(doc.venueLower, token);
      var inText = countOf(doc.textLower, token);
      if (!inTitle && !inVenue && !inText) return 0;
      total += inTitle * 10 + inVenue * 2 + inText;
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
          docs = [];
          flattenIndex(data).forEach(function (doc) {
            var url = doc && safeUrl(doc.url);
            if (!url || !TYPE_LABELS.hasOwnProperty(doc.type)) return;
            var title = plainText(String(doc.title || ""));
            var text = plainText(String(doc.text || ""));
            var venue = plainText(String(doc.venue || ""));
            docs.push({
              type: doc.type, url: url, date: String(doc.date || ""),
              title: title, text: text, venue: venue,
              titleLower: title.toLowerCase(), textLower: text.toLowerCase(),
              venueLower: venue.toLowerCase()
            });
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
        status.textContent = "Type to search " + docs.length + " posts, talks, publications, and projects.";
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
        // The title gets the full width (two lines at most); the badge, date,
        // and venue share a meta line under it. The venue tells apart works
        // that share a title (e.g. a book chapter and a journal article).
        // Not an <a>: an option may not contain a focusable control (WCAG
        // 4.1.2, axe nested-interactive), so the URL rides on data-href and
        // the click handlers below follow it (modifier/middle clicks open a
        // new tab, as a link would).
        li.innerHTML =
          '<span class="search-result__link" data-href="' + escapeHtml(doc.url) + '">' +
          '<span class="search-result__title">' + highlight(doc.title, tokens) + "</span>" +
          '<span class="search-result__meta">' +
          '<span class="badge badge--' + doc.type + '">' + TYPE_LABELS[doc.type] + "</span>" +
          '<span class="search-result__date">' + escapeHtml(doc.date) + "</span>" +
          (doc.venue ? '<span class="search-result__venue">' + highlight(doc.venue, tokens) + "</span>" : "") +
          "</span>" +
          (doc.text ? '<span class="search-result__snippet">' + highlight(snippet(doc, tokens), tokens) + "</span>" : "") +
          "</span>";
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
          follow(resultHref(item), event.metaKey || event.ctrlKey);
        }
      }
    });

    function resultHref(element) {
      var link = element && element.closest && (element.closest(".search-result__link") ||
        (element.querySelector && element.querySelector(".search-result__link")));
      return link ? new URL(link.getAttribute("data-href"), window.location.href).href : null;
    }

    // Go to a result: a new tab when asked, a jump for a result on this
    // page, otherwise a normal navigation.
    function follow(href, newTab) {
      if (!href) return;
      if (newTab) {
        dialog.close();
        window.open(href, "_blank", "noopener");
      } else if (!jumpWithinPage(href)) {
        dialog.close();
        window.location.href = href;
      }
    }

    // Clicks: a plain click follows the result; a modifier click or a
    // middle click opens it in a new tab.
    list.addEventListener("click", function (event) {
      if (event.button !== 0) return;
      var href = resultHref(event.target);
      if (!href) return;
      event.preventDefault();
      follow(href, event.metaKey || event.ctrlKey || event.shiftKey);
    });
    list.addEventListener("auxclick", function (event) {
      if (event.button !== 1) return;
      var href = resultHref(event.target);
      if (!href) return;
      event.preventDefault();
      follow(href, true);
    });

    // A result on the current page (e.g. a talk while on /presentations/):
    // close the dialog, update the hash, and bring the target into view with
    // focus on it. Returns false for results on other pages.
    function jumpWithinPage(href) {
      var url = new URL(href, window.location.href);
      var here = window.location;
      if (!url.hash || url.origin !== here.origin || url.pathname !== here.pathname || url.search !== here.search) {
        return false;
      }
      var target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return false;
      dialog.close();
      if (here.hash !== url.hash) here.hash = url.hash;
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.scrollIntoView({ block: "start" });
      target.focus({ preventScroll: true });
      return true;
    }

    // A click on the backdrop (outside the panel) closes the dialog.
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  }

  function init() {
    initTheme();
    initNav();
    initPrint();
    initStickyHeader();
    initCodeBlocks();
    initActivity();
    initSearch();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
