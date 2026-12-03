/**
 * Блоки контента, которые встречаются на нескольких страницах.
 * Каждая функция возвращает готовый HTML-фрагмент.
 */

import { site, services, steps, advantages, videoProjects, legalRevision } from "./site.data.mjs";
import { icon } from "./layout.mjs";

export function photoImage(photo, { base = "", className = "", loading = "lazy", priority = "auto" } = {}) {
  const src = /^https?:/.test(photo.src) ? photo.src : base + photo.src;
  return `<img src="${src}" alt="${photo.alt}" width="${photo.width}" height="${photo.height}"${className ? ` class="${className}"` : ""}${photo.focus ? ` style="object-position:${photo.focus}"` : ""} loading="${loading}" decoding="async" fetchpriority="${priority}">`;
}

/* ===== Шапка внутренней страницы ===== */
export function pageHero({ title, lead, facts = [], jumps = [], photo = null, cta = true, priceHref = "", base = "" }) {
  const factsHtml = facts.length
    ? `<ul class="page-hero__facts">
          ${facts.map((f) => `<li><b>${f.b}</b><span>${f.s}</span></li>`).join("\n          ")}
        </ul>`
    : "";

  const ctaHtml = cta
    ? `<div class="page-hero__cta">
          <a href="#zayavka" class="btn btn--gold">Обсудить задачу</a>
          ${priceHref ? `<a href="${priceHref}" class="text-link">Рассчитать стоимость</a>` : `<a href="${base}portfolio.html" class="text-link">Посмотреть работы</a>`}
        </div>`
    : "";

  const media = photo
    ? `<div class="page-hero__media${photo.width <= 480 ? " page-hero__media--portrait" : ""}">
        ${photoImage(photo, { base, loading: "eager", priority: "high" })}
      </div>`
    : "";

  return `<section class="page-hero${photo ? "" : " page-hero--plain"}">
  <div class="container page-hero__inner">
    <div class="page-hero__text">
      <h1 class="page-hero__title">${title}</h1>
      ${lead ? `<p class="page-hero__lead">${lead}</p>` : ""}
      ${factsHtml}
      ${ctaHtml}
      ${jumps.length ? `<nav class="section-jumps" aria-label="Категории услуг">${jumps.map((j) => `<a href="${j.href}">${j.label}</a>`).join("")}</nav>` : ""}
    </div>
    ${media}
  </div>
</section>`;
}

export function servicePrice(service) {
  if (!service.offers) return `<span class="service-price">${service.price}</span>`;
  return `<span class="service-price">${service.offers.map((offer) => `<span class="service-price__offer"><small>${offer.label}</small><strong>${offer.price}</strong></span>`).join("")}</span>`;
}

/* ===== Сетка карточек услуг =====
   `dir` — путь до папки услуг относительно текущей страницы:
   "uslugi/" для корневых страниц и "" для страниц внутри самой папки. */
export function serviceGrid(list, dir = "uslugi/") {
  const cards = list
    .map(
      (s) => `<article class="service-card">
        <h3><a href="${dir}${s.slug}.html" class="stretch">${s.menu}</a></h3>
        ${servicePrice(s)}
        ${icon("arrow", "service-card__arrow")}
      </article>`
    )
    .join("\n      ");
  return `<div class="services__grid">
      ${cards}
    </div>`;
}

/* ===== Сетка видеопроектов ===== */
export function projectVideo(project, base = "") {
  return `<video class="project__video" controls muted playsinline preload="metadata" poster="${base}${project.poster}" aria-label="${project.alt}">
    <source src="${base}${project.video}" type="video/mp4">
  </video>`;
}

export function videoGrid(base = "") {
  const cards = videoProjects
    .map(
      (p, i) => `<article class="project project--video" id="video-${i + 1}">
        <div class="project__media">
          ${projectVideo(p, base)}
        </div>
        <h3 class="project__title">${p.title}</h3>
      </article>`
    )
    .join("\n      ");
  return `<div class="portfolio__grid portfolio__grid--video">
      ${cards}
    </div>`;
}

/* ===== Фотогалерея реальных работ ===== */
export function workShot(photo, group, base = "", loading = "lazy") {
  return `<figure class="work-shot">
    <a href="${base}${photo.src}" data-work-photo data-group="${group}" data-caption="${photo.alt}" aria-haspopup="dialog" aria-controls="work-lightbox" aria-label="Открыть фотографию: ${photo.alt}">
      ${photoImage(photo, { base, loading })}
      <span class="work-shot__open" aria-hidden="true">${icon("expand")}</span>
    </a>
  </figure>`;
}

export function photoDialog() {
  return `<dialog class="lightbox" id="work-lightbox" aria-labelledby="work-lightbox-caption">
      <button class="lightbox__close" id="work-lightbox-close" type="button" aria-label="Закрыть фотографию">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
      <div class="lightbox__content">
        <img class="lightbox__image" id="work-lightbox-image" alt="">
        <p class="sr-only" id="work-lightbox-caption"></p>
      </div>
      <div class="lightbox__nav">
        <button type="button" id="work-lightbox-prev" aria-label="Предыдущая фотография">${icon("arrow")}</button>
        <span id="work-lightbox-counter" aria-live="polite"></span>
        <button type="button" id="work-lightbox-next" aria-label="Следующая фотография">${icon("arrow")}</button>
      </div>
    </dialog>`;
}

export function workGallery(groups) {
  const count = groups.reduce((total, group) => total + group.photos.length, 0);
  const nav = groups
    .map((group) => `<a href="#work-${group.id}" data-work-filter="${group.id}" class="work-nav__link"><span>${group.short}</span><small>${group.photos.length}</small></a>`)
    .join("\n      ");

  const sections = groups
    .map((group, groupIndex) => {
      const ordered = group.id === "tile" ? [group.photos[3], group.photos[1], group.photos[0], group.photos[2]] : group.photos;
      const photos = ordered
        .map((photo, photoIndex) => workShot(photo, group.id, "", groupIndex === 0 && photoIndex < 2 ? "eager" : "lazy"))
        .join("\n        ");

      return `<section class="work-group" id="work-${group.id}" data-work-group="${group.id}" aria-labelledby="title-${group.id}">
      <div class="work-group__head">
        <h2 id="title-${group.id}">${group.title}</h2>
        <span class="work-group__count">${group.photos.length} фото</span>
        <div class="album-turn" hidden>
          <button type="button" data-prev aria-label="Предыдущее фото" aria-controls="gallery-${group.id}">${icon("arrow")}</button>
          <span class="album-turn__position" aria-live="polite">1 / ${group.photos.length}</span>
          <button type="button" data-next aria-label="Следующее фото" aria-controls="gallery-${group.id}">${icon("arrow")}</button>
        </div>
      </div>
      <nav class="section-jumps" aria-label="Услуги">
        ${services.filter((s) => s.examples.includes(group.id)).map((s) => `<a href="uslugi/${s.slug}.html">${s.menu}</a>`).join(" ")}
      </nav>
      <div class="work-gallery" id="gallery-${group.id}">
        ${photos}
      </div>
    </section>`;
    })
    .join("\n\n    ");

  const options = groups.map((g) => `<option value="${g.id}">${g.short} (${g.photos.length})</option>`).join("");
  return `<div class="album-layout"><div class="album-index"><label class="work-picker" hidden>Вид работ
      <select id="work-picker"><option value="all">Все фотографии (${count})</option>${options}</select>
    </label>
    <nav class="work-nav" aria-label="Разделы портфолио">
      <span class="album-index__label">Вид работ</span>
      <a href="#works" data-work-filter="all" class="work-nav__link is-active" aria-current="true">Все работы<small>${count}</small></a>
      ${nav}
    </nav>
    <p class="work-count sr-only" id="work-count" role="status" aria-live="polite">Все направления · ${count} фото</p>

    </div><div class="album-sections">${sections}</div></div>

    ${photoDialog()}`;
}

/* ===== Этапы работы ===== */
export function stepsBlock() {
  const items = steps
    .map(
      (s, i) => `<li class="step">
        <span class="step__num">${String(i + 1).padStart(2, "0")}</span>
        <h3>${s.t}</h3>
        <p>${s.d}</p>
      </li>`
    )
    .join("\n      ");
  return `<ol class="steps__grid">
      ${items}
    </ol>`;
}

/* ===== Преимущества ===== */
export function advantagesBlock() {
  const items = advantages
    .map(
      (a) => `<li>
        ${icon(a.icon)}
        <div><b>${a.t}</b><span>${a.d}</span></div>
      </li>`
    )
    .join("\n      ");
  return `<ul class="features">
      ${items}
    </ul>`;
}

/* ===== Таблица цен ===== */
export function priceTable(rows, caption = "") {
  const body = rows
    .map(
      (r) => `<tr>
          <th scope="row">${r.n}</th>
          <td>${r.u}</td>
          <td class="price-table__value">${r.p}</td>
        </tr>`
    )
    .join("\n        ");
  return `<div class="price-table__wrap">
      <table class="price-table">
        ${caption ? `<caption>${caption}</caption>` : ""}
        <thead>
          <tr><th scope="col">Вид работ</th><th scope="col">Ед.</th><th scope="col">Цена</th></tr>
        </thead>
        <tbody>
        ${body}
        </tbody>
      </table>
    </div>`;
}

/* ===== FAQ на <details> — работает и без JS ===== */
export function faqBlock(items) {
  const list = items
    .map(
      (f) => `<details class="faq__item">
        <summary>
          <span>${f.q}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
        </summary>
        <div class="faq__answer"><p>${f.a}</p></div>
      </details>`
    )
    .join("\n      ");
  return `<div class="faq">
      ${list}
    </div>`;
}

/* ===== Форма заявки ===== */
export function ctaBlock({ base = "", title = "Обсудить ремонт", note = "", subject = "", showContacts = true } = {}) {
  return `<section class="section section--cta" id="zayavka">
  <div class="container">
    <div class="cta-card">
      <div class="cta-card__text">
        <h2 class="section__title">${title}</h2>
        ${note ? `<p class="section__note">${note}</p>` : ""}
        ${showContacts && site.email ? `<ul class="cta-card__contacts">
          <li>${icon("phone")}<a href="${site.phoneHref}">${site.phone}</a></li>
          <li>${icon("mail")}<a href="mailto:${site.email}">${site.email}</a></li>
          ${site.address ? `<li>${icon("pin")}<span>${site.address}</span></li>` : ""}
        </ul>` : ""}
      </div>
      ${site.email ? '<form class="cta-form" id="contact-form" novalidate>' : '<fieldset class="cta-form" disabled aria-label="Приём заявок закрыт">'}
        ${subject ? `<input type="hidden" name="subject" value="${subject}">` : ""}
        <label class="field">
          <span>Ваше имя</span>
          <input type="text" name="name" id="cf-name" placeholder="Иван" autocomplete="name" required>
        </label>
        <label class="field">
          <span>Телефон</span>
          <input type="tel" name="phone" id="cf-phone" placeholder="+7 999 123-45-67" inputmode="tel" autocomplete="tel" aria-describedby="cf-phone-error" required>
          <small class="field__error" id="cf-phone-error" role="alert"></small>
        </label>
        <label class="field">
          <span>Комментарий <i>(необязательно)</i></span>
          <textarea name="comment" id="cf-comment" rows="2" placeholder="${subject ? subject + ", " : ""}например: двушка в новостройке"></textarea>
        </label>
        ${site.email ? `<label class="consent">
          <input type="checkbox" name="consent_pd" id="cf-consent" required>
          <span>Я даю <a href="${base}legal/consent.html" target="_blank" rel="noopener">согласие на обработку персональных данных</a></span>
        </label>
        <p class="cta-form__note"><a href="${base}legal/privacy.html" target="_blank" rel="noopener">Политика обработки персональных данных</a></p>
        <input type="hidden" name="consent_ts" id="cf-consent-ts">
        <input type="hidden" name="consent_docs_rev" value="${legalRevision}">
        <button type="submit" class="btn btn--gold btn--full" id="cf-submit" disabled aria-disabled="true">Подготовить письмо</button>
        <div class="mail-draft" hidden><p class="mail-draft__body"></p><a class="btn btn--gold" id="cf-mail" href="mailto:${site.email}">Открыть в почте</a></div>
      </form>` : `<button type="button" class="btn btn--gold btn--full" disabled>Приём заявок закрыт</button>
      </fieldset>`}
    </div>
  </div>
</section>`;
}

/* ===== Заголовок секции ===== */
export function sectionHead({ title, note = "", link = null, row = false }) {
  const heading = `<h2 class="section__title">${title}</h2>${note ? `\n        <p class="section__note">${note}</p>` : ""}`;

  // В «строчном» варианте заголовок и ссылка разъезжаются по краям,
  // поэтому текст заворачивается в дополнительный <div>.
  const inner = row
    ? `<div>
        ${heading}
      </div>
      ${link ? `<a href="${link.href}" class="link-arrow">${link.label}${icon("arrow")}</a>` : ""}`
    : heading;

  return `<div class="section__head${row ? " section__head--row" : ""}">
      ${inner}
    </div>`;
}

/* ===== Смежные услуги ===== */
export function relatedBlock(slugs, dir = "uslugi/", { alt = false } = {}) {
  const list = slugs
    .map((slug) => services.find((s) => s.slug === slug))
    .filter(Boolean);
  if (!list.length) return "";
  const cards = list
    .map(
      (s) => `<a href="${dir}${s.slug}.html" class="related-card">
        <span class="related-card__icon">${icon(s.icon)}</span>
        <b>${s.menu}</b>
        ${servicePrice(s)}
        ${icon("arrow", "related-card__arrow")}
      </a>`
    )
    .join("\n      ");
  return `<section class="section${alt ? " section--alt" : ""}">
  <div class="container">
    <div class="section__head">
      <h2 class="section__title">Смежные услуги</h2>
    </div>
    <div class="related-grid">
      ${cards}
    </div>
  </div>
</section>`;
}
