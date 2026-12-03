// Apply the saved theme before the page paints (prevents a white flash in dark mode).
// Kept as a separate file so the Content-Security-Policy can block ALL inline scripts.
try {
  var pref = localStorage.getItem("tasktopia-theme") || "system";
  var dark = pref === "dark" || (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.setAttribute("data-theme", dark ? "tasktopia-dark" : "tasktopia");
} catch (e) {}
