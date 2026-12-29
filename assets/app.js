(() => {
  const I18N = window.ROOF_I18N;
  const UI = window.ROOF_UI;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function splitWords(el, accents = []) {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach((word, i) => {
      const span = document.createElement("span");
      span.className = "word" + (accents.includes(word.replace(/[.,!?]/g, "")) ? " accent" : "");
      span.style.setProperty("--i", i);
      span.textContent = word;
      el.appendChild(span);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  }

  function applyLanguage(lang) {
    I18N.lang = lang;
    document.documentElement.lang = lang;
    try { localStorage.setItem("roofstar-lang", lang); } catch (_) {}

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const value = I18N.get(el.dataset.i18n);
      if (value !== null) el.textContent = value;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const value = I18N.get(el.dataset.i18nPlaceholder);
      if (value !== null) el.placeholder = value;
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const value = I18N.get(el.dataset.i18nAria) ?? UI[lang][el.dataset.i18nAria];
      if (value) el.setAttribute("aria-label", value);
    });
    const titleKey = document.body.dataset.title;
    if (titleKey) document.title = I18N.get(titleKey) || document.title;

    const toggle = document.querySelector(".lang-toggle");
    if (toggle) {
      toggle.querySelector(".lang-label").textContent = UI[lang].langButton;
      toggle.setAttribute("aria-label", UI[lang].langAria);
      toggle.setAttribute("title", UI[lang].langAria);
    }

    document.querySelectorAll('[data-animate="words"]').forEach((el) => {
      const set = el.dataset.accentSet;
      splitWords(el, set ? UI[lang][set + "Accent"] : []);
    });
    document.querySelectorAll("[data-empty-title]").forEach((el) => { el.textContent = UI[lang].emptyTitle; });
    document.querySelectorAll("[data-empty-text]").forEach((el) => { el.textContent = UI[lang].emptyText; });
    document.querySelectorAll("[data-empty-reset]").forEach((el) => { el.textContent = UI[lang].emptyReset; });
    document.querySelectorAll("[data-search-label]").forEach((el) => { el.textContent = UI[lang].searchLabel; });
    document.querySelectorAll("[data-search-input]").forEach((el) => { el.placeholder = UI[lang].searchPh; });
    document.querySelectorAll("[data-success-title]").forEach((el) => { el.textContent = UI[lang].successTitle; });
    document.querySelectorAll("[data-success-text]").forEach((el) => { el.textContent = UI[lang].successText; });
    document.querySelectorAll("[data-code-label]").forEach((el) => { el.textContent = UI[lang].codeLabel; });
    document.querySelectorAll("[data-again]").forEach((el) => { el.textContent = UI[lang].again; });
    document.querySelectorAll("[data-summary-name]").forEach((el) => { el.textContent = UI[lang].summaryName; });
    document.querySelectorAll("[data-summary-date]").forEach((el) => { el.textContent = UI[lang].summaryDate; });
    document.querySelectorAll("[data-summary-time]").forEach((el) => { el.textContent = UI[lang].summaryTime; });
    document.querySelectorAll("[data-summary-guests]").forEach((el) => { el.textContent = UI[lang].summaryGuests; });
    document.querySelectorAll("[data-summary-seat]").forEach((el) => { el.textContent = UI[lang].summarySeat; });
    document.querySelectorAll("[data-seat-view]").forEach((el) => { el.textContent = UI[lang].seatView; });
    document.querySelectorAll("[data-seat-terrace]").forEach((el) => { el.textContent = UI[lang].seatTerrace; });
    document.querySelectorAll("[data-seat-hall]").forEach((el) => { el.textContent = UI[lang].seatHall; });
    document.querySelectorAll("[data-res-submit]").forEach((el) => { el.textContent = I18N.t("res.submit"); });

    if (typeof window.onLanguageChanged === "function") window.onLanguageChanged(lang);
  }

  let saved = "tr";
  const urlLang = new URLSearchParams(window.location.search).get("lang");
  if (urlLang === "en" || urlLang === "tr") saved = urlLang;
  else try { saved = localStorage.getItem("roofstar-lang") === "en" ? "en" : "tr"; } catch (_) {}
  applyLanguage(saved);

  document.querySelectorAll(".lang-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = I18N.lang === "tr" ? "en" : "tr";
      applyLanguage(next);
      const url = new URL(window.location.href);
      url.searchParams.set("lang", next);
      history.replaceState(null, "", url);
    });
  });

  const header = document.querySelector(".site-header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const menuBtn = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  if (menuBtn && nav) {
    const navLabel = (open) => open ? (I18N.lang === "tr" ? "Menüyü kapat" : "Close menu") : (I18N.lang === "tr" ? "Menüyü aç" : "Open menu");
    menuBtn.setAttribute("aria-label", navLabel(false));
    const setNav = (open) => {
      nav.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", navLabel(open));
    };
    window.onLanguageChanged = (() => { const prev = window.onLanguageChanged; return (lang) => { if (prev) prev(lang); menuBtn.setAttribute("aria-label", navLabel(nav.classList.contains("open"))); }; })();
    menuBtn.addEventListener("click", () => setNav(!nav.classList.contains("open")));
    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setNav(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });
    document.addEventListener("click", (e) => {
      if (nav.classList.contains("open") && !nav.contains(e.target) && !menuBtn.contains(e.target)) setNav(false);
    });
  }

  if (!reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".sentence-reveal, .rise-in").forEach((el) => {
      io.observe(el);
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
        setTimeout(() => el.classList.add("in"), 80);
      }
    });
  } else {
    document.querySelectorAll(".sentence-reveal, .rise-in").forEach((el) => el.classList.add("in"));
  }

  if (!reduced && finePointer) {
    document.querySelectorAll(".glass-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        card.style.setProperty("--rx", ((0.5 - y) * 5).toFixed(2) + "deg");
        card.style.setProperty("--ry", ((x - 0.5) * 6).toFixed(2) + "deg");
        card.style.setProperty("--lift", "-5px");
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--lift", "0px");
      });
    });
  }

  const search = document.querySelector("[data-search-input]");
  if (search) {
    const fold = (s) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
    const indexItems = () => Array.from(document.querySelectorAll(".menu-item")).forEach((item) => {
      const names = Array.from(item.querySelectorAll("[data-i18n]")).map((el) => {
        const key = el.dataset.i18n;
        return [el.textContent, EN[key] || ""].join(" ");
      });
      item.dataset.search = fold(names.join(" ") + " " + (item.dataset.tags || ""));
    });
    indexItems();
    const items = Array.from(document.querySelectorAll(".menu-item"));

    const empty = document.querySelector(".menu-empty");
    const filter = () => {
      const q = fold(search.value.trim());
      let visible = 0;
      items.forEach((item) => {
        const match = !q || item.dataset.search.includes(q);
        item.hidden = !match;
        if (match) visible++;
      });
      document.querySelectorAll(".menu-section").forEach((section) => {
        const shown = section.querySelectorAll(".menu-item:not([hidden])").length;
        section.hidden = shown === 0;
      });
      document.querySelectorAll(".category-rail a").forEach((a) => {
        const target = document.querySelector(a.getAttribute("href"));
        a.hidden = !target || target.hidden;
      });
      if (empty) empty.hidden = visible > 0;
    };
    search.addEventListener("input", filter);
    const reset = document.querySelector("[data-empty-reset]");
    if (reset) reset.addEventListener("click", () => { search.value = ""; filter(); search.focus(); });
    const prevLangHook = window.onLanguageChanged;
    window.onLanguageChanged = (lang) => {
      if (prevLangHook) prevLangHook(lang);
      indexItems();
      filter();
    };
    filter();
  }

  const railLinks = Array.from(document.querySelectorAll(".category-rail a"));
  if (railLinks.length && "IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        railLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
      });
    }, { rootMargin: "-160px 0px -65% 0px" });
    document.querySelectorAll(".menu-section").forEach((s) => spy.observe(s));
  }

  const form = document.querySelector("#reservation-form");
  if (form) {
    const dateInput = form.querySelector("#res-date");
    const timeInput = form.querySelector("#res-time");
    const today = new Date();
    const iso = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
    dateInput.min = iso(today);
    dateInput.value = iso(today);
    if (!timeInput.value) timeInput.value = "19:30";

    const setError = (field, message) => {
      const error = field.closest(".field").querySelector(".field-error");
      error.textContent = message;
      field.setAttribute("aria-invalid", message ? "true" : "false");
    };

    form.querySelectorAll("input, select").forEach((field) => {
      field.addEventListener("input", () => setError(field, ""));
      field.addEventListener("change", () => setError(field, ""));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const fields = {
        name: form.querySelector("#res-name"),
        phone: form.querySelector("#res-phone"),
        email: form.querySelector("#res-email"),
        date: dateInput,
        time: timeInput
      };
      const errors = {};
      if (String(data.get("name") || "").trim().length < 2) errors.name = UI[I18N.lang].errName;
      if ((String(data.get("phone") || "").match(/\d/g) || []).length < 10) errors.phone = UI[I18N.lang].errPhone;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email") || "").trim())) errors.email = UI[I18N.lang].errEmail;
      if (!data.get("date") || data.get("date") < iso(today)) errors.date = UI[I18N.lang].errDate;
      if (!data.get("time")) errors.time = UI[I18N.lang].errTime;
      Object.entries(fields).forEach(([key, field]) => setError(field, errors[key] || ""));
      const first = Object.keys(errors)[0];
      if (first) { fields[first].focus(); return; }

      const seatMap = { view: UI[I18N.lang].seatView, terrace: UI[I18N.lang].seatTerrace, hall: UI[I18N.lang].seatHall };
      const code = "RSB-" + Math.random().toString(36).slice(2, 6).toUpperCase();
      const success = document.querySelector("#reservation-success");
      success.querySelector("[data-code]").textContent = code;
      success.querySelector("[data-summary-name-val]").textContent = String(data.get("name")).trim();
      success.querySelector("[data-summary-date-val]").textContent = String(data.get("date"));
      success.querySelector("[data-summary-time-val]").textContent = String(data.get("time"));
      success.querySelector("[data-summary-guests-val]").textContent = String(data.get("guests"));
      success.querySelector("[data-summary-seat-val]").textContent = seatMap[data.get("seat")] || "";
      form.closest(".res-card").hidden = true;
      success.hidden = false;
      success.querySelector("h2").setAttribute("tabindex", "-1");
      success.querySelector("h2").focus();
    });

    const again = document.querySelector("[data-again]");
    if (again) again.addEventListener("click", () => {
      document.querySelector("#reservation-success").hidden = true;
      form.closest(".res-card").hidden = false;
      form.reset();
      dateInput.value = iso(today);
      timeInput.value = "19:30";
      form.querySelector("#res-name").focus();
    });
  }
})();
