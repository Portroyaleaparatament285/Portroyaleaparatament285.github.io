(function () {
  "use strict";

  function initialise() {
    var selector = document.querySelector(".lang-switch");
    if (!selector || typeof window.matchMedia !== "function") return;

    var items = Array.from(selector.querySelectorAll("a[hreflang], button[data-lang]"));
    if (items.length < 2) return;

    var originals = items.map(function (item) { return item.innerHTML; });
    var names = { en: "English", es: "Español", de: "Deutsch" };
    var labels = { en: "Choose language", es: "Elegir idioma", de: "Sprache wählen" };
    var mobile = window.matchMedia("(max-width: 1020px)");
    var trigger;
    var panel;

    function language(item) {
      return (item.getAttribute("hreflang") || item.getAttribute("data-lang") || "en").split("-")[0].toLowerCase();
    }

    function currentItem() {
      return items.find(function (item) {
        return item.getAttribute("aria-current") === "page" ||
          item.getAttribute("aria-pressed") === "true" || item.classList.contains("active");
      }) || items.find(function (item) {
        return language(item) === document.documentElement.lang.split("-")[0];
      }) || items[0];
    }

    function updateCurrent() {
      if (!trigger) return;
      var code = language(currentItem());
      trigger.querySelector(".language-menu-current").textContent = code.toUpperCase();
      trigger.setAttribute("aria-label", (labels[code] || labels.en) + " · " + (names[code] || code));
    }

    function close(restoreFocus) {
      if (!trigger) return;
      panel.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      if (restoreFocus) trigger.focus({ preventScroll: true });
    }

    function open() {
      panel.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
    }

    function build() {
      if (trigger) return;
      var hadFocus = selector.contains(document.activeElement);
      trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "language-menu-toggle";
      trigger.setAttribute("aria-controls", "mobile-language-list");
      trigger.setAttribute("aria-expanded", "false");
      var code = document.createElement("span");
      code.className = "language-menu-current";
      var arrow = document.createElement("span");
      arrow.className = "language-menu-chevron";
      arrow.setAttribute("aria-hidden", "true");
      trigger.append(code, arrow);

      panel = document.createElement("div");
      panel.id = "mobile-language-list";
      panel.className = "language-menu-panel";
      panel.hidden = true;
      items.forEach(function (item) {
        var itemCode = document.createElement("span");
        itemCode.className = "language-menu-code";
        itemCode.textContent = language(item).toUpperCase();
        var name = document.createElement("span");
        name.className = "language-menu-name";
        name.textContent = names[language(item)] || item.textContent;
        item.replaceChildren(itemCode, name);
        panel.appendChild(item);
      });
      selector.append(trigger, panel);
      selector.classList.add("mobile-language-menu");
      updateCurrent();
      trigger.addEventListener("click", function () {
        if (panel.hidden) open();
        else close(false);
      });
      trigger.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        open();
        items[event.key === "ArrowUp" ? items.length - 1 : 0].focus();
      });
      panel.addEventListener("click", function (event) {
        if (event.target.closest("a, button[data-lang]")) close(false);
      });
      if (hadFocus) trigger.focus({ preventScroll: true });
    }

    function remove() {
      if (!trigger) return;
      var active = document.activeElement;
      var hadFocus = selector.contains(active);
      items.forEach(function (item, index) {
        item.innerHTML = originals[index];
        selector.insertBefore(item, trigger);
      });
      trigger.remove();
      panel.remove();
      trigger = null;
      panel = null;
      selector.classList.remove("mobile-language-menu");
      if (hadFocus) (items.includes(active) ? active : currentItem()).focus({ preventScroll: true });
    }

    function syncMode() {
      if (mobile.matches) build();
      else remove();
    }

    document.addEventListener("pointerdown", function (event) {
      if (trigger && !panel.hidden && !selector.contains(event.target)) close(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && trigger && !panel.hidden) {
        event.preventDefault();
        event.stopPropagation();
        close(true);
      }
    });
    selector.addEventListener("focusout", function (event) {
      if (trigger && !selector.contains(event.relatedTarget)) close(false);
    });
    window.addEventListener("scroll", function () { close(false); }, { passive: true });
    window.addEventListener("portroyale:languagechange", updateCurrent);
    if (typeof mobile.addEventListener === "function") mobile.addEventListener("change", syncMode);
    else mobile.addListener(syncMode);
    if (typeof MutationObserver === "function") {
      var observer = new MutationObserver(updateCurrent);
      items.forEach(function (item) {
        observer.observe(item, { attributes: true, attributeFilter: ["class", "aria-current", "aria-pressed"] });
      });
    }
    syncMode();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialise, { once: true });
  else initialise();
}());
