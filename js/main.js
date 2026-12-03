"use strict";

/* Один скрипт на все страницы. Каждый блок сначала проверяет,
   что нужные элементы есть в разметке, и молча выходит, если их нет. */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ===== Toast ===== */
function showToast(message, duration = 4500) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("is-visible"), duration);
}

/* ===== Выезжающее меню ===== */
const drawer = $("#drawer");
const overlay = $("#drawer-overlay");
const openBtn = $("#menu-open");
const closeBtn = $("#menu-close");

if (drawer && overlay && openBtn) {
  const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';
  let lastFocused = null;
  const background = $$(".header, main, .footer, #cookie-banner");

  const isOpen = () => drawer.classList.contains("is-open");

  function openDrawer() {
    if (isOpen()) return;
    lastFocused = document.activeElement;

    // Компенсируем ширину исчезающей полосы прокрутки, чтобы страница не дёргалась.
    const gap = window.innerWidth - document.documentElement.clientWidth;
    if (gap > 0) document.body.style.paddingRight = gap + "px";

    drawer.hidden = false;
    overlay.hidden = false;
    // Перерисовка до добавления класса — иначе перехода не будет.
    void drawer.offsetWidth;
    drawer.classList.add("is-open");
    overlay.classList.add("is-open");
    document.body.classList.add("is-locked");
    openBtn.setAttribute("aria-expanded", "true");
    background.forEach((el) => { el.inert = true; });

    const first = drawer.querySelector(FOCUSABLE);
    if (first) first.focus();
  }

  function closeDrawer({ restoreFocus = true } = {}) {
    if (!isOpen()) return;
    drawer.classList.remove("is-open");
    overlay.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    document.body.style.paddingRight = "";
    openBtn.setAttribute("aria-expanded", "false");
    background.forEach((el) => { el.inert = false; });

    const finish = () => {
      if (!isOpen()) {
        drawer.hidden = true;
        overlay.hidden = true;
      }
    };
    if (reduceMotion) finish();
    else setTimeout(finish, 420);

    if (restoreFocus && lastFocused) lastFocused.focus();
  }

  openBtn.addEventListener("click", openDrawer);
  if (closeBtn) closeBtn.addEventListener("click", () => closeDrawer());
  overlay.addEventListener("click", () => closeDrawer());

  // Переход по ссылке внутри панели: закрываем без возврата фокуса на кнопку,
  // иначе на якорных ссылках фокус уезжает обратно в шапку.
  $$("a[href]", drawer).forEach((link) =>
    link.addEventListener("click", () => closeDrawer({ restoreFocus: false }))
  );

  document.addEventListener("keydown", (e) => {
    if (!isOpen()) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeDrawer();
      return;
    }

    // Фокус не должен уходить за пределы открытой панели.
    if (e.key === "Tab") {
      const items = $$(FOCUSABLE, drawer).filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

/* Ввод без маски: можно вставить номер и свободно исправить любую цифру. */
const phoneDigits = (value) => value.trim().replace(/[\s()+.\-]/g, "").replace(/^8(?=\d{10}$)/, "7");
const phoneValid = (value) => /^(?:7\d{10}|\d{10})$/.test(phoneDigits(value));
const phoneInput = $("#cf-phone");
phoneInput?.addEventListener("input", () => {
  phoneInput.removeAttribute("aria-invalid");
  $("#cf-phone-error").textContent = "";
});

/* ===== Письмо о ремонте ===== */
const form = $("#contact-form");
if (form) {
  const consent = $("#cf-consent");
  const submit = $("#cf-submit");
  const consentRow = consent.closest(".consent");
  const draft = $(".mail-draft", form);
  const mail = $("#cf-mail");
  const address = mail.getAttribute("href").split("?")[0];
  form.addEventListener("input", () => {
    draft.hidden = true;
    submit.hidden = false;
    mail.setAttribute("href", address);
    $(".mail-draft__body", draft).textContent = "";
  });

  // Кнопка выглядит заблокированной, пока не отмечено согласие на обработку
  // ПДн. Настоящий disabled не подходит: с него не приходят события, и
  // объяснить человеку причину было бы нечем — держим блокировку в submit.
  const syncConsent = () => {
    submit.setAttribute("aria-disabled", String(!consent.checked));
    if (consent.checked) consentRow.classList.remove("is-hint");
  };
  consent.addEventListener("change", syncConsent);
  syncConsent();
  submit.disabled = false;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!consent.checked) {
      consentRow.classList.add("is-hint");
      consentRow.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
      consent.focus();
      return;
    }

    const name = $("#cf-name");
    if (!name.value.trim()) {
      showToast("Укажите ваше имя.");
      name.focus();
      return;
    }
    const phone = $("#cf-phone");
    const error = $("#cf-phone-error");
    if (!phoneValid(phone.value)) {
      error.textContent = "Проверьте номер: например, +7 999 123-45-67.";
      phone.setAttribute("aria-invalid", "true");
      phone.focus();
      return;
    }

    $("#cf-consent-ts").value = new Date().toISOString();
    error.textContent = "";
    phone.removeAttribute("aria-invalid");
    const subject = form.elements.namedItem("subject")?.value || "Ремонт квартиры";
    const message = [subject, $("#cf-comment").value.trim(), name.value.trim(), phone.value.trim()].filter(Boolean);
    if ($("#cf-ads")?.checked) message.push("Согласен получать новости и специальные предложения.");
    const body = message.join("\r\n");
    $(".mail-draft__body", draft).textContent = body;
    mail.href = address + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    draft.hidden = false;
    submit.hidden = true;
    mail.focus();
  });
}

/* ===== Cookie =====
   Аналитика на боевом сайте подключается только из loadAnalytics(),
   то есть после явного «Принять». До этого не грузится ничего. */
const cookieBanner = $("#cookie-banner");
if (cookieBanner) {
  const KEY = "rr_cookie_consent";
  const TTL = 365 * 24 * 60 * 60 * 1000; // 12 месяцев

  const readChoice = () => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const saved = JSON.parse(raw);
      if (Date.now() - saved.ts > TTL) {
        localStorage.removeItem(KEY);
        return null;
      }
      return saved.value;
    } catch {
      return null;
    }
  };

  const saveChoice = (value) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ value, ts: Date.now() }));
    } catch {
      /* приватный режим — просто не запоминаем выбор */
    }
  };

  const loadAnalytics = () => {
    // Здесь подключается счётчик клиента (Яндекс Метрика).
    // Демо-сайт аналитику не грузит, поэтому тело пустое.
  };

  const choice = readChoice();
  if (choice === "accepted") loadAnalytics();
  else if (choice !== "declined") cookieBanner.hidden = false;

  $("#cookie-accept").addEventListener("click", () => {
    saveChoice("accepted");
    loadAnalytics();
    cookieBanner.hidden = true;
  });

  $("#cookie-decline").addEventListener("click", () => {
    saveChoice("declined");
    cookieBanner.hidden = true;
  });
}

// Оба режима используют один ракурс, поэтому граница показывает только изменение отделки.
const room = $(".room");
if (room) {
  const compare = $(".room__compare", room);
  const sequence = $(".room__sequence", room);
  const steps = $(".room__steps", room);
  const reveal = $("#room-reveal");
  function showSplit() {
    const value = reveal.valueAsNumber;
    compare.style.setProperty("--split", value + "%");
    compare.classList.toggle("at-start", value < 10);
    compare.classList.toggle("at-end", value > 90);
    reveal.setAttribute("aria-valuetext", `Комната без отделки занимает ${value}% изображения`);
  }
  reveal.hidden = false;
  reveal.addEventListener("input", showSplit);
  showSplit();
  const modes = $(".room__modes", room);
  modes.hidden = false;
  const buttons = $$("[data-room-mode]", modes);
  buttons.forEach((button) => button.addEventListener("click", () => {
    const mode = button.dataset.roomMode;
    const cover = $(".cinema-cover", room);
    if (cover) cover.hidden = mode !== "cover";
    room.dataset.mode = mode;
    const comparing = mode === "compare";
    compare.hidden = !comparing;
    sequence.hidden = mode !== "sequence";
    steps.hidden = mode !== "sequence";
    buttons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  }));

}

// The range controls a continuous, reversible reveal between aligned room photographs.
const renovation = $(".renovation");
if (renovation) {
  const picture = $(".renovation__picture", renovation);
  const frames = $$(".renovation__frame", picture);
  const controls = $(".renovation__controls", renovation);
  const range = $("#renovation-progress");
  const expand = $(".renovation__expand", renovation);
  const dialog = $("#renovation-dialog");
  const loaded = new Set();
  if (window.matchMedia("(pointer: coarse)").matches) range.value = "0";
  function render() {
    const percent = range.valueAsNumber;
    const position = percent * (frames.length - 1) / 100;
    const available = frames.map((_, i) => i).filter((i) => loaded.has(i));
    const index = available.filter((i) => i <= position).at(-1);
    const next = available.find((i) => i > position);
    const blend = next === undefined ? 0 : (position - index) / (next - index);
    frames.forEach((frame, i) => {
      const front = i === next && blend > 0;
      frame.style.visibility = i === index || front ? "visible" : "hidden";
      frame.toggleAttribute("data-blend", front);
      if (front) frame.style.setProperty("--edge", `${(blend * 144 - 44).toFixed(2)}%`);
    });
    range.style.setProperty("--progress", percent + "%");
    range.setAttribute("aria-valuetext", percent === 0 ? "Без отделки" : percent === 100 ? "Под ключ" : `Ремонт, ${Math.round(percent)}%`);
  }
  // Start with the end frames and include the intermediate photographs as they arrive.
  frames.forEach((frame, i) => {
    const markLoaded = () => {
      loaded.add(i);
      if (!loaded.has(0) || !loaded.has(frames.length - 1)) return;
      controls.hidden = false;
      picture.classList.add("is-interactive");
      if (typeof dialog.showModal === "function") expand.hidden = false;
      render();
    };
    frame.addEventListener("load", markLoaded, { once: true });
    if (frame.complete && frame.naturalWidth) markLoaded();
  });
  range.addEventListener("input", render);
  let drag;
  const endDrag = () => {
    drag = null;
    picture.removeAttribute("data-dragging");
  };
  picture.addEventListener("pointerdown", (event) => {
    if (controls.hidden || !event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, value: range.valueAsNumber, width: picture.clientWidth };
    picture.setPointerCapture(drag.id);
    picture.setAttribute("data-dragging", "");
  });
  picture.addEventListener("pointermove", (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const distance = event.pointerType === "touch" ? drag.x - event.clientX : event.clientX - drag.x;
    const offset = 100 * distance / drag.width;
    range.valueAsNumber = Math.max(0, Math.min(100, drag.value + offset));
    render();
  });
  picture.addEventListener("lostpointercapture", endDrag);
  picture.addEventListener("pointercancel", endDrag);
  if (dialog) {
    expand.addEventListener("click", () => {
      if (dialog.open) {
        dialog.close();
        return;
      }
      dialog.append(renovation);
      dialog.showModal();
      expand.title = "Свернуть комнату";
      expand.setAttribute("aria-label", expand.title);
      document.body.classList.add("is-locked");
      expand.focus({ preventScroll: true });
    });
    dialog.addEventListener("close", () => {
      dialog.before(renovation);
      expand.title = "Развернуть комнату";
      expand.setAttribute("aria-label", expand.title);
      document.body.classList.remove("is-locked");
      expand.focus({ preventScroll: true });
    });
  }
}

const estimate = $(".estimate");
if (estimate) {
  const type = $("#estimate-type");
  const packages = $("#estimate-package");
  const requested = new URLSearchParams(location.search).get("usluga");
  if (Array.from(type.options).some((option) => option.value === requested)) type.value = requested;
  const area = $("#estimate-area");
  const total = $("#estimate-total");
  const detail = $("#estimate-detail");
  const label = $("#estimate-label");
  const format = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
  let offers;
  function updateEstimate() {
    const offer = offers.find((item) => item.kind === packages.value);
    const size = area.valueAsNumber;
    const amount = Math.round(size * offer.rate);
    const valid = area.validity.valid && size > 0 && Number.isSafeInteger(amount);
    area.setAttribute("aria-invalid", String(!valid && area.value !== ""));
    label.textContent = offer.kind === "materials" ? "Стоимость с материалами" : "Стоимость работ";
    total.textContent = valid ? `${offer.from ? "от " : ""}${format.format(amount)} ₽` : "Укажите площадь";
    detail.textContent = valid ? `${format.format(size)} м² × ${format.format(offer.rate)} ₽/м²` : "Введите положительное число в м².";
  }
  function updatePackages() {
    const previous = packages.value || "materials";
    offers = JSON.parse(type.selectedOptions[0].dataset.offers);
    packages.replaceChildren(...offers.map((offer) => new Option(offer.label, offer.kind)));
    if (offers.some((offer) => offer.kind === previous)) packages.value = previous;
    packages.disabled = offers.length === 1;
    updateEstimate();
  }
  area.addEventListener("input", updateEstimate);
  packages.addEventListener("change", updateEstimate);
  type.addEventListener("change", updatePackages);
  updatePackages();
  estimate.hidden = false;
}

// Ссылки на странице остаются запасным путём к ролику без модального просмотра.
const filmPlayer = $(".film-player");
if (filmPlayer && typeof filmPlayer.showModal === "function") {
  const film = $("video", filmPlayer);
  const closeFilm = $("button", filmPlayer);
  let opener;
  $$("[data-film]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      $("#film-title").textContent = link.dataset.filmTitle;
      film.poster = link.dataset.poster || $("img", link).src;
      film.src = link.dataset.film;
      filmPlayer.showModal();
      document.body.classList.add("is-locked");
      closeFilm.focus();
      film.play().catch(() => {}); // Плеер также доступен через штатные controls.
    });
  });
  closeFilm.addEventListener("click", () => filmPlayer.close());
  filmPlayer.addEventListener("click", (event) => {
    if (event.target !== filmPlayer) return;
    const box = filmPlayer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) filmPlayer.close();
  });
  filmPlayer.addEventListener("close", () => {
    film.pause();
    film.removeAttribute("src");
    film.load();
    document.body.classList.remove("is-locked");
    opener?.focus({ preventScroll: true });
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) film.pause();
  });
}

/* ===== Видео: обычное управление, один ролик за раз ===== */
const portfolioVideos = $$(".project__video");
portfolioVideos.forEach((video) => {
  video.addEventListener("play", () => {
    portfolioVideos.forEach((other) => { if (other !== video) other.pause(); });
  });
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) portfolioVideos.forEach((video) => video.pause());
});

/* ===== Сборка комнаты: шесть этапов, без перехвата прокрутки ===== */
const assembly = $("#assembly");
if (assembly && $("#assembly-range")) {
  const frames = $$(".assembly__frame", assembly);
  const range = $("#assembly-range");
  const next = $("#assembly-next");
  const showAssembly = (value) => {
    const index = Math.max(0, Math.min(frames.length - 1, Math.trunc(Number(value)) || 0));
    frames.forEach((frame, i) => {
      frame.classList.toggle("is-active", i === index);
      frame.setAttribute("aria-hidden", String(i !== index));
    });
    range.value = String(index);
    range.setAttribute("aria-valuetext", frames[index].alt);
    $("#assembly-counter").textContent = `${index + 1} из ${frames.length}`;
    $("#assembly-caption").textContent = frames[index].alt;
    $("#assembly-note").textContent = frames[index].dataset.note;
    next.textContent = index === frames.length - 1 ? "Посмотреть сначала" : "Следующий этап";
  };
  range.addEventListener("input", () => showAssembly(range.value));
  next.addEventListener("click", () => showAssembly((Number(range.value) + 1) % frames.length));
  showAssembly(range.value);
}

/* ===== Выбор направления работ. Без JavaScript остаются обычные якоря. ===== */
const workFilters = $$("[data-work-filter]");
const workGroups = $$("[data-work-group]");
if (workFilters.length) {
  const picker = $("#work-picker");
  if (picker) {
    picker.parentElement.hidden = false;
    picker.addEventListener("change", () => {
      const link = workFilters.find((item) => item.dataset.workFilter === picker.value);
      link?.click();
    });
  }
  for (const group of workGroups) {
    const controls = $(".album-turn", group);
    if (!controls) continue;
    const strip = $(".work-gallery", group);
    const shots = $$(".work-shot", strip);
    const previous = $("[data-prev]", controls);
    const next = $("[data-next]", controls);
    const position = $(".album-turn__position", controls);
    const step = () => shots[1].getBoundingClientRect().left - shots[0].getBoundingClientRect().left;
    const current = () => Math.max(0, Math.min(shots.length - 1, Math.round(strip.scrollLeft / (step() || 1))));
    const sync = () => {
      if (!strip.clientWidth) return;
      const index = current();
      previous.disabled = index === 0;
      next.disabled = index === shots.length - 1;
      const text = `${index + 1} / ${shots.length}`;
      if (position.textContent !== text) position.textContent = text;
    };
    const turn = (direction) => strip.scrollTo({ left: (current() + direction) * step(), behavior: "instant" });
    if (shots.length > 1) {
      controls.hidden = false;
      previous.addEventListener("click", () => turn(-1));
      next.addEventListener("click", () => turn(1));
      strip.addEventListener("scroll", sync, { passive: true });
      new ResizeObserver(sync).observe(strip);
      sync();
    }
  }
  const selectWorkGroup = (id) => {
    if (id !== "all" && !workGroups.some((group) => group.dataset.workGroup === id)) return;
    if (picker) picker.value = id;
    workGroups.forEach((group) => { group.hidden = id !== "all" && group.dataset.workGroup !== id; });
    workFilters.forEach((link) => {
      const active = link.dataset.workFilter === id;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    const count = workGroups.filter((group) => !group.hidden).reduce((total, group) => total + $$(".work-shot", group).length, 0);
    $("#work-count").textContent = `${id === "all" ? "Все направления" : $("span", workFilters.find((link) => link.dataset.workFilter === id)).textContent} · ${count} фото`;
  };
  workFilters.forEach((link) => link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectWorkGroup(link.dataset.workFilter);
    history.replaceState(null, "", link.getAttribute("href"));
    const first = workGroups.find((group) => !group.hidden);
    if (first && first.getBoundingClientRect().top < 0) first.scrollIntoView({ block: "start", behavior: "instant" });
  }));
  const syncWorkHash = () => {
    if (location.hash.startsWith("#work-")) selectWorkGroup(location.hash.slice(6));
    else if (location.hash === "#works" || !location.hash) selectWorkGroup("all");
  };
  window.addEventListener("hashchange", syncWorkHash);
  syncWorkHash();
}

/* ===== Общий просмотр для обложки и галереи ===== */
const workLightbox = $("#work-lightbox");
if (workLightbox && typeof workLightbox.showModal === "function") {
  const photos = $$(".work-shot [data-work-photo]");
  const image = $("#work-lightbox-image");
  const caption = $("#work-lightbox-caption");
  const counter = $("#work-lightbox-counter");
  let opener = null;
  let album = [];
  let index = 0;
  const showPhoto = (next) => {
    index = (next + album.length) % album.length;
    const link = album[index];
    image.src = link.href;
    image.alt = $("img", link).alt;
    caption.textContent = link.dataset.caption;
    counter.textContent = `${index + 1} / ${album.length}`;
  };
  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("[data-work-photo]");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    album = photos.filter((photo) => photo.dataset.group === link.dataset.group);
    if (!album.length) return;
    event.preventDefault();
    opener = link;
    showPhoto(Math.max(0, album.findIndex((photo) => photo.href === link.href)));
    document.body.classList.add("is-locked");
    workLightbox.showModal();
  });
  let swipe = null;
  image.addEventListener("pointerdown", (event) => {
    swipe = event.isPrimary && event.pointerType === "touch" ? { x: event.clientX, y: event.clientY } : null;
  });
  image.addEventListener("pointercancel", () => { swipe = null; });
  image.addEventListener("pointerup", (event) => {
    if (!swipe) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > 1.5 * Math.abs(dy)) showPhoto(index + (dx < 0 ? 1 : -1));
  });
  $("#work-lightbox-prev").addEventListener("click", () => showPhoto(index - 1));
  $("#work-lightbox-next").addEventListener("click", () => showPhoto(index + 1));
  $("#work-lightbox-close").addEventListener("click", () => workLightbox.close());
  workLightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      showPhoto(index + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  workLightbox.addEventListener("click", (event) => {
    if (event.target === workLightbox) workLightbox.close();
  });
  workLightbox.addEventListener("close", () => {
    document.body.classList.remove("is-locked");
    image.removeAttribute("src");
    opener?.focus({ preventScroll: true });
  });
}
