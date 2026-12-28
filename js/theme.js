/**
 * Midnight Emerald Theme Controller — Kevin & Eldin Wedding Website
 * Automatically matches the visitor's OS/device Dark or Light Mode on first visit
 * via prefers-color-scheme, while allowing manual toggle and persisting overrides
 * in localStorage with a smooth 350ms transition.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "kevin-eldin-theme";
  var DARK_VALUE = "dark";
  var LIGHT_VALUE = "light";
  var TRANSITION_MS = 380;

  var root = document.documentElement;
  var toggleBtn = document.getElementById("themeToggle");
  var transitionTimer = null;
  var colorSchemeQuery =
    window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function getSavedTheme() {
    try {
      var val = window.localStorage.getItem(STORAGE_KEY);
      return val === DARK_VALUE || val === LIGHT_VALUE ? val : null;
    } catch (_) {
      return null;
    }
  }

  function isDark() {
    return root.getAttribute("data-theme") === DARK_VALUE;
  }

  function syncButtonUI() {
    if (!toggleBtn) return;
    var dark = isDark();
    toggleBtn.setAttribute("aria-pressed", dark ? "true" : "false");
    toggleBtn.setAttribute(
      "aria-label",
      dark ? "Switch to Light Mode" : "Switch to Midnight Emerald Dark Mode"
    );
    toggleBtn.setAttribute(
      "title",
      dark ? "Switch to Light Mode" : "Switch to Midnight Emerald Dark Mode"
    );
  }

  function applyTheme(dark, animate, persist) {
    if (animate) {
      root.classList.add("theme-animating");
      if (transitionTimer) window.clearTimeout(transitionTimer);
      transitionTimer = window.setTimeout(function () {
        root.classList.remove("theme-animating");
      }, TRANSITION_MS);
    }

    if (dark) {
      root.setAttribute("data-theme", DARK_VALUE);
    } else {
      root.removeAttribute("data-theme");
    }

    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, dark ? DARK_VALUE : LIGHT_VALUE);
      } catch (_) {
        // Ignore storage errors in restricted browsing modes
      }
    }

    syncButtonUI();
  }

  // Re-sync initial state in case localStorage wasn't saved yet
  if (!getSavedTheme() && colorSchemeQuery) {
    applyTheme(colorSchemeQuery.matches, false, false);
  } else {
    syncButtonUI();
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      applyTheme(!isDark(), true, true);
    });
  }

  // Follow live OS/device theme changes unless visitor chose a manual preference
  if (colorSchemeQuery) {
    var onSystemChange = function (event) {
      if (!getSavedTheme()) {
        applyTheme(event.matches, true, false);
      }
    };
    if (typeof colorSchemeQuery.addEventListener === "function") {
      colorSchemeQuery.addEventListener("change", onSystemChange);
    } else if (typeof colorSchemeQuery.addListener === "function") {
      colorSchemeQuery.addListener(onSystemChange);
    }
  }
})();
