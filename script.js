"use strict";

document.documentElement.classList.add("js");

const comparison = document.querySelector(".compare-view");
if (comparison) {
  const slider = comparison.querySelector("input");
  function updateComparison() {
    const split = Number(slider.value);
    comparison.style.setProperty("--split", split + "%");
    comparison.toggleAttribute("data-hide-before", split < 20);
    comparison.toggleAttribute("data-hide-after", split > 80);
    slider.setAttribute("aria-valuetext", slider.value + " % před líčením, " + (100 - slider.value) + " % po líčení");
  }
  slider.addEventListener("input", updateComparison);
  updateComparison();
}

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");
const desktopNav = window.matchMedia("(min-width: 56.25em)");
const menuBackground = [...document.querySelectorAll(".skip-link, .header-inner > .brand, main, footer")];

function closeMenu(restoreFocus = false) {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Otevřít menu");
  navigation.classList.remove("is-open");
  if (restoreFocus) menuButton.focus({ preventScroll: true });
  navigation.inert = !desktopNav.matches;
  document.body.classList.remove("locked");
  menuBackground.forEach((element) => { element.inert = false; });
}

if (menuButton && navigation) {
  navigation.inert = !desktopNav.matches;
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    if (isOpen) return closeMenu(true);
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Zavřít menu");
    navigation.inert = false;
    navigation.classList.add("is-open");
    document.body.classList.add("locked");
    menuBackground.forEach((element) => { element.inert = true; });
    navigation.querySelector("a")?.focus({ preventScroll: true });
  });
  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a") && !desktopNav.matches) closeMenu(true);
  });
  document.addEventListener("keydown", (event) => {
    if (menuButton.getAttribute("aria-expanded") !== "true") return;
    if (event.key === "Escape") closeMenu(true);
    if (event.key === "Tab") {
      const controls = [menuButton, ...navigation.querySelectorAll("a")];
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  // A control hidden by the breakpoint may already have lost focus by the time
  // matchMedia runs. Retain the last nav control, not a stale page-wide target.
  let lastNavControl = null;
  document.addEventListener("focusin", ({ target }) => {
    lastNavControl = target === menuButton || navigation.contains(target) ? target : null;
  });
  document.addEventListener("pointerdown", ({ target }) => {
    if (!menuButton.contains(target) && !navigation.contains(target)) lastNavControl = null;
  }, { capture: true });
  desktopNav.addEventListener("change", () => {
    const focused = document.activeElement === document.body ? lastNavControl : document.activeElement;
    const focusWasInMenu = focused && navigation.contains(focused);
    closeMenu(!desktopNav.matches && focusWasInMenu);
    if (desktopNav.matches && focused === menuButton) {
      (navigation.querySelector("[aria-current]") || navigation.querySelector("a"))?.focus({ preventScroll: true });
    }
  });
}

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
}

const galleryItems = [...document.querySelectorAll(".gallery-item")];
const lightbox = document.querySelector(".lightbox");

if (galleryItems.length && lightbox) {
  let visibleItems = [...galleryItems];
  let activeIndex = 0;
  let opener = null;
  let touchStart = null;
  const image = lightbox.querySelector(".lightbox-image");
  const caption = lightbox.querySelector(".lightbox-caption");
  const counter = lightbox.querySelector("[data-lightbox-count]");

  const photo = lightbox.querySelector(".lightbox-photo");
  const pairLabels = photo.querySelector(".lightbox-pair-labels");
  const modes = lightbox.querySelector(".lightbox-modes");
  const modeButtons = [...modes.querySelectorAll("[data-view]")];
  const inquiryLink = lightbox.querySelector(".lightbox-link");
  const filterLink = document.querySelector(".filter-link");
  const inquiries = {
    svatebni: ["svatebni", "Poptat svatební líčení"],
    vecerni: ["vecerni", "Poptat večerní líčení"],
    ples: ["vecerni", "Poptat plesové líčení"],
    foto: ["foto", "Poptat líčení na focení"],
    denni: ["jine", "Zeptat se na denní líčení", "denni"]
  };

  function updateInquiry(link, category) {
    const inquiry = inquiries[category];
    const params = new URLSearchParams();
    if (inquiry) params.set("sluzba", inquiry[0]);
    if (inquiry?.[2]) params.set("dotaz", inquiry[2]);
    const query = params.toString();
    link.href = query ? "kontakt.html?" + query : "kontakt.html";
    link.textContent = inquiry ? inquiry[1] : "Poptat líčení";
  }

  function setView(view) {
    const item = visibleItems[activeIndex];
    const label = { before: "před líčením", after: "po líčení", both: "před a po líčení" };
    photo.dataset.view = view;
    if (pairLabels) pairLabels.hidden = modes.hidden || view !== "both";
    image.alt = modes.hidden ? item.querySelector("img").alt : item.dataset.caption + ", " + label[view];
    modeButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.view === view));
    });
  }
  modeButtons.forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));

  function showImage(index) {
    activeIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[activeIndex];
    const thumbnail = item.querySelector("img");
    // Show the cached preview while the original is loading.
    const original = item.dataset.full || thumbnail.src;
    const preview = thumbnail.currentSrc;
    if (preview && preview !== original && thumbnail.naturalWidth) {
      image.src = preview;
      const full = new Image();
      full.onload = () => {
        if (lightbox.open && visibleItems[activeIndex] === item) image.src = original;
      };
      full.src = original;
    } else {
      image.src = original;
    }
    modes.hidden = !item.hasAttribute("data-pair");
    photo.style.setProperty("--focus", item.style.getPropertyValue("--focus"));
    photo.style.setProperty("--short-focus", item.style.getPropertyValue("--short-focus"));
    const defaultView = window.matchMedia("(max-width: 42em)").matches ? "after" : "both";
    setView(modes.hidden ? "both" : lightbox.open ? photo.dataset.view : defaultView);
    updateInquiry(inquiryLink, item.dataset.category);
    for (const control of lightbox.querySelectorAll(".lightbox-prev, .lightbox-next")) {
      control.hidden = visibleItems.length === 1;
    }
    const position = document.createElement("span");
    position.className = "sr-only";
    position.textContent = `, fotografie ${activeIndex + 1} z ${visibleItems.length}`;
    caption.replaceChildren(item.dataset.caption, position);
    counter.textContent = `${activeIndex + 1} / ${visibleItems.length}`;
  }

  galleryItems.forEach((item) => item.addEventListener("click", (event) => {
    const index = visibleItems.indexOf(item);
    if (index < 0 || typeof lightbox.showModal !== "function" || event.defaultPrevented ||
        event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = item;
    showImage(index);
    lightbox.showModal();
    lightbox.scrollTop = 0;
    document.body.classList.add("locked");
    lightbox.querySelector(".lightbox-close").focus();
  }));
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showImage(activeIndex - 1));
  lightbox.querySelector(".lightbox-next").addEventListener("click", () => showImage(activeIndex + 1));
  lightbox.addEventListener("close", () => {
    document.body.classList.remove("locked");
    if (opener) opener.focus({ preventScroll: true });
  });
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      lightbox.close();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showImage(activeIndex + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
  image.addEventListener("touchstart", (event) => {
    if (event.touches.length > 1) { touchStart = null; return; }
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });
  image.addEventListener("touchend", (event) => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const distanceX = touch.clientX - touchStart.x;
    const distanceY = touch.clientY - touchStart.y;
    if (Math.abs(distanceX) > 50 && Math.abs(distanceX) > Math.abs(distanceY)) {
      showImage(activeIndex + (distanceX < 0 ? 1 : -1));
    }
    touchStart = null;
  }, { passive: true });
  image.addEventListener("touchcancel", () => { touchStart = null; }, { passive: true });

  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-filter]").forEach((filter) => {
        filter.setAttribute("aria-pressed", String(filter === button));
      });
      galleryItems.forEach((item) => {
        item.hidden = button.dataset.filter !== "all" && item.dataset.category !== button.dataset.filter;
      });
      visibleItems = galleryItems.filter((item) => !item.hidden);
      updateInquiry(filterLink, button.dataset.filter);
      filterLink.hidden = button.dataset.filter === "all";
      document.querySelector("[data-gallery-count]").textContent = `${visibleItems.length} ${visibleItems.length === 1 ? "ukázka" : visibleItems.length < 5 ? "ukázky" : "ukázek"}`;
    });
  });
}

const form = document.querySelector(".contact-form");

if (form) {
  const submitButton = form.querySelector('[type="submit"]');
  const fields = [...form.querySelectorAll('input:not([type="hidden"]):not([name="_honey"]), select, textarea')];
  const dateInput = form.elements.namedItem("date");
  function updateEarliestDate() {
    const today = new Date();
    dateInput.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  }
  updateEarliestDate();
  const serviceInput = form.elements.namedItem("service");
  // Native selects do not wrap long option labels at high text zoom. Change
  // only their display labels; values and the full enquiry names stay intact.
  const shortServices = {
    svatebni: "Svatba", vecerni: "Večer / ples", foto: "Focení",
    kurz: "Kurz líčení", jine: "Jiný dotaz"
  };
  function fitServiceLabels() {
    const narrow = serviceInput.clientWidth < 14 * parseFloat(getComputedStyle(serviceInput).fontSize);
    for (const option of serviceInput.options) {
      if (narrow && shortServices[option.value]) option.label = shortServices[option.value];
      else option.removeAttribute("label");
    }
  }
  fitServiceLabels();
  if ("ResizeObserver" in window) new ResizeObserver(fitServiceLabels).observe(serviceInput);
  else window.addEventListener("resize", fitServiceLabels);
  const inquiryParams = new URLSearchParams(location.search);
  const requestedService = inquiryParams.get("sluzba");
  const asksAboutDayMakeup = requestedService === "jine" && inquiryParams.get("dotaz") === "denni";
  const messageHint = form.querySelector("#message-hint");
  const defaultHint = messageHint.textContent;
  const hints = {
    svatebni: "V kolik potřebujete být připravená? Budu líčit jen vás, nebo i někoho dalšího? Napište mi také, jestli chcete zkoušku.",
    vecerni: "Na jakou akci se chystáte a co byste ráda zvýraznila?",
    foto: "Co budete fotit? Pokud máte představu o líčení, přidejte klidně odkaz na fotku.",
    kurz: "Co byste se ráda naučila a s čím si při líčení nevíte rady?"
  };
  function updateHint() {
    messageHint.textContent = asksAboutDayMakeup && serviceInput.value === "jine"
      ? "Ptáte se na denní líčení. Napište, kdy ho potřebujete a jaký vzhled byste si přála."
      : hints[serviceInput.value] || defaultHint;
  }
  function selectService() {
    if ([...serviceInput.options].some((option) => option.value === requestedService)) {
      serviceInput.value = requestedService;
    }
    updateHint();
  }
  serviceInput.addEventListener("change", updateHint);
  selectService();
  const progress = document.querySelector("[data-form-progress]");
  const status = form.querySelector(".form-status");
  const result = form.querySelector("[data-form-result]");
  const emailButton = form.querySelector("[data-email]");
  const downloadButton = form.querySelector("[data-download]");
  const formFields = form.querySelector(".form-fields");
  const privacyReturn = document.querySelector(".privacy-back");
  const newRequest = form.querySelector("[data-new-request]");
  const submitLabel = form.querySelector("[data-submit-label]");
  const idleLabel = submitLabel.textContent;
  let preparedMessage = "";
  let isSubmitting = false;

  window.addEventListener("pageshow", () => {
    updateEarliestDate();
    updateHint();
  });

  newRequest.addEventListener("click", () => {
    status.hidden = true;
    formFields.hidden = false;
    privacyReturn.setAttribute("href", "#consent");
    selectService();
    serviceInput.focus();
  });

  function showStatus(state, message, showAlternatives = false, focusResult = true) {
    const success = state === "success";
    status.dataset.state = state;
    result.textContent = message;
    downloadButton.hidden = !showAlternatives;
    emailButton.hidden = !showAlternatives;
    newRequest.hidden = !success;
    formFields.hidden = success;
    privacyReturn.setAttribute("href", success ? "#" + status.id : "#consent");
    status.hidden = false;
    if (focusResult) {
      status.focus({ preventScroll: true });
      status.scrollIntoView({ block: "center", behavior: "instant" });
    } else if (progress) {
      progress.textContent = message;
    }
  }

  function validateField(field) {
    let error = "";
    if (field.required && (field.type === "checkbox" ? !field.checked : !field.value.trim())) {
      const requiredErrors = {
        service: "Vyberte službu, nebo zvolte „Jiný dotaz / zatím nevím“.",
        name: "Doplňte prosím své jméno.",
        email: "Doplňte e-mail, na který vám můžu odpovědět.",
        message: "Napište krátkou zprávu nebo dotaz.",
        consent: "Potvrďte prosím seznámení s informacemi o zpracování údajů."
      };
      error = requiredErrors[field.name] || "Vyplňte prosím toto pole.";
    } else if (field.type === "email" && field.validity.typeMismatch) {
      error = "Zadejte platný e-mail, například jmeno@domena.cz.";
    } else if (field.type === "tel" && field.value.trim() &&
        (!/^\+?[\d\s()-]+$/.test(field.value.trim()) || field.value.replace(/\D/g, "").length < 6)) {
      error = "Zadejte telefonní číslo, případně s předvolbou +420.";
    } else if (field.type === "date" && (field.validity.badInput || field.validity.rangeUnderflow)) {
      error = "Vyberte dnešní nebo budoucí datum.";
    } else if (field.validity.tooLong) {
      error = "Text je příliš dlouhý. Zkraťte jej prosím.";
    }
    const errorElement = document.getElementById(`${field.id}-error`);
    if (errorElement) errorElement.textContent = error;
    field.setAttribute("aria-invalid", String(Boolean(error)));
    return !error;
  }

  fields.forEach((field) => {
    field.addEventListener("blur", () => validateField(field));
    field.addEventListener("input", () => {
      status.hidden = true;
      preparedMessage = "";
      if (field.getAttribute("aria-invalid") === "true") validateField(field);
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    updateEarliestDate();
    let firstInvalid = null;
    fields.forEach((field) => {
      if (!validateField(field) && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      status.hidden = true;
      firstInvalid.focus();
      return;
    }
    const values = new FormData(form);
    const selectedService = asksAboutDayMakeup && serviceInput.value === "jine"
      ? "Dotaz na denní líčení"
      : serviceInput.selectedOptions[0].textContent;
    const selectedDate = dateInput.value ? new Date(`${dateInput.value}T12:00:00`).toLocaleDateString("cs-CZ") : "Po domluvě";
    preparedMessage = [
      "Dobrý den, Jano,", "", "posílám poptávku líčení:", "",
      `Jméno: ${values.get("name").trim()}`,
      `E-mail: ${values.get("email").trim()}`,
      `Telefon: ${values.get("phone").trim() || "Neuveden"}`,
      `Služba: ${selectedService}`,
      `Datum: ${selectedDate}`,
      `Místo: ${values.get("place").trim() || "Po domluvě"}`, "",
      values.get("message").trim(), "", "Děkuji."
    ].join("\n");
    if (location.protocol === "http:" || location.protocol === "https:") {
      const emailService = {
        serviceId: form.dataset.emailjsService.trim(),
        templateId: form.dataset.emailjsTemplate.trim(),
        publicKey: form.dataset.emailjsPublicKey.trim()
      };
      if (!emailService.serviceId || !emailService.templateId || !emailService.publicKey) {
        showStatus("notice", "Přímé odeslání není dostupné. Otevřete připravený e-mail a odešlete ho ze své schránky.", true);
        return;
      }
      const payload = {
        service_id: emailService.serviceId,
        template_id: emailService.templateId,
        user_id: emailService.publicKey,
        template_params: {
          client_name: values.get("name").trim(),
          reply_to: values.get("email").trim(),
          phone: values.get("phone").trim() || "Neuveden",
          service: selectedService,
          date: selectedDate,
          place: values.get("place").trim() || "Po domluvě",
          message: values.get("message").trim()
        }
      };
      if (values.get("_honey")) {
        showStatus("error", "Poptávku se nepodařilo odeslat. Můžete ji odeslat ze své e-mailové aplikace.", true);
        return;
      }
      isSubmitting = true;
      if (fields.includes(document.activeElement)) submitButton.focus({ preventScroll: true });
      submitButton.setAttribute("aria-disabled", "true");
      fields.forEach((field) => { field.disabled = true; });
      form.setAttribute("aria-busy", "true");
      submitLabel.textContent = "Odesílání…";
      status.hidden = true;
      if (progress) progress.textContent = "Odesíláme vaši poptávku…";
      const uncertainDelivery = "Odeslání se nepodařilo potvrdit. Údaje zůstaly vyplněné. Pokud zprávu pošlete znovu, může dorazit dvakrát.";
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      let outcome = ["error", uncertainDelivery, true];
      try {
        const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        const responseText = await response.text();
        if (response.status === 200 && responseText.trim() === "OK") {
          form.reset();
          preparedMessage = "";
          outcome = ["success", "Děkuji za poptávku. Ozvu se vám na uvedený e-mail. Termín zatím není potvrzený."];
        } else if (response.status >= 400 && response.status < 500 && response.status !== 408) {
          outcome = ["error", "Zprávu se nepodařilo odeslat. Údaje zůstaly vyplněné. Otevřete připravený e-mail a odešlete ho ze své schránky.", true];
        }
      } catch {
        // A lost connection cannot establish whether the request was delivered.
      } finally {
        clearTimeout(timeout);
        fields.forEach((field) => { field.disabled = false; });
        submitButton.removeAttribute("aria-disabled");
        submitLabel.textContent = idleLabel;
        form.removeAttribute("aria-busy");
        if (progress) progress.textContent = "";
        isSubmitting = false;
      }
      showStatus(outcome[0], outcome[1], outcome[2], form.contains(document.activeElement));
      return;
    }
    showStatus("notice", "Z tohoto náhledu zpráva neodešla. Otevřete připravený e-mail a odešlete ho ze své schránky.", true);
  });

  form.querySelector("[data-download]").addEventListener("click", () => {
    if (!preparedMessage) return;
    const url = URL.createObjectURL(new Blob(["\uFEFF", preparedMessage], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "poptavka-liceni.txt";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  emailButton.addEventListener("click", () => {
    if (!preparedMessage || emailButton.hidden) return;
    location.href = `mailto:${encodeURIComponent(form.dataset.recipient.trim())}?subject=${encodeURIComponent("Poptávka líčení")}&body=${encodeURIComponent(preparedMessage)}`;
  });

  // Keep the native e-mail fallback available if the script fails to load or
  // initialization stops before the submit handler is ready.
  form.noValidate = true;
  submitButton.disabled = false;
  form.querySelector("[data-form-fallback]").hidden = true;
}
