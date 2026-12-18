document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  if (typeof HTMLDialogElement === "undefined" || typeof HTMLDialogElement.prototype.showModal !== "function") return;

  const homepageChoice = document.getElementById("booking-choice");
  const guideTrigger = document.querySelector("#readerTopBar .site-nav-links a[href^='https://www.booking.com/']");
  const triggers = homepageChoice ? document.querySelectorAll("[data-booking-choice]") : guideTrigger ? [guideTrigger] : [];
  if (!triggers.length) return;

  const choice = homepageChoice || makeGuideChoice();
  if (!homepageChoice) {
    syncHeaderChoice();
    if (guideTrigger.hasAttribute("data-es-href")) {
      window.addEventListener("portroyale:languagechange", syncHeaderChoice);
    }
  }
  let activeTrigger;
  for (const trigger of triggers) {
    trigger.setAttribute("role", "button");
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-controls", choice.id);
    trigger.addEventListener("click", function (event) {
      event.preventDefault();
      activeTrigger = trigger;
      choice.showModal();
    });
    trigger.addEventListener("keydown", function (event) {
      if (event.key !== " ") return;
      event.preventDefault();
      if (!event.repeat) trigger.click();
    });
  }
  choice.addEventListener("click", function (event) {
    if (event.target === choice || event.target.closest("a[href]")) choice.close();
  });
  choice.addEventListener("close", function () {
    if (activeTrigger) activeTrigger.focus({ preventScroll: true });
  });

  function syncHeaderChoice() {
    const language = document.documentElement.lang.split("-")[0].toLowerCase();
    const copy = {
      en: ["Choose a booking platform", "Close"],
      es: ["Elige una plataforma de reserva", "Cerrar"],
      de: ["Buchungsplattform wählen", "Schließen"],
    }[language];
    choice.querySelector("h2").textContent = copy[0];
    choice.querySelector("button").setAttribute("aria-label", copy[1]);
    choice.querySelector(".booking-btn").href = guideTrigger.href;
    guideTrigger.setAttribute("href", "#booking-choice");
    guideTrigger.removeAttribute("target");
    guideTrigger.removeAttribute("rel");
  }

  function makeGuideChoice() {
    const dialog = document.createElement("dialog");
    dialog.className = "booking-choice";
    dialog.id = "booking-choice";
    dialog.setAttribute("aria-labelledby", "booking-choice-title");
    dialog.innerHTML = `
      <div class="booking-choice-panel">
        <div class="booking-choice-heading">
          <h2 id="booking-choice-title"></h2>
          <form method="dialog">
            <button class="booking-choice-close" type="submit">×</button>
          </form>
        </div>
        <div class="booking-choice-actions">
          <a class="booking-btn" target="_blank" rel="noopener" autofocus>Booking.com</a>
          <a class="airbnb-btn" href="https://www.airbnb.com/rooms/1578752206890521119" target="_blank" rel="noopener">Airbnb</a>
        </div>
      </div>`;
    document.body.appendChild(dialog);
    return dialog;
  }
});
