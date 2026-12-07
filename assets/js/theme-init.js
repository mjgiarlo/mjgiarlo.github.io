// Set the theme before any CSS loads so the page never paints in the wrong
// theme: a saved choice wins, then the system preference. Loaded
// synchronously in <head>, ahead of the stylesheet; an external file so the
// Content-Security-Policy needs no inline scripts.
(function () {
  var root = document.documentElement, theme;
  root.classList.add("js");
  try { theme = localStorage.getItem("theme"); } catch (e) { /* storage blocked */ }
  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  root.setAttribute("data-theme", theme);
})();
