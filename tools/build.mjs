/**
 * Генератор статики.
 *   node tools/build.mjs
 * Собирает все .html из данных и шаблонов. Результат — обычные файлы
 * в корне репозитория, GitHub Pages отдаёт их без какой-либо сборки.
 */

import { cp, readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { site, services, categories, workGroups, serviceBySlug, legalDocs, production, preview, siteUrl as SITE_URL } from "./site.data.mjs";
import { apartments, apartmentTour } from "./apartments.mjs";
import { page, breadcrumbs, icon } from "./layout.mjs";
import {
  pageHero, photoImage, serviceGrid, servicePrice, stepsBlock,
  priceTable, faqBlock, ctaBlock,
  sectionHead, relatedBlock, videoGrid, workGallery, workShot, photoDialog, projectVideo,
} from "./blocks.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");


const legacy = {
  "uslugi/kuhnya.html": "uslugi/",
  "uslugi/vannaya.html": "portfolio.html#kvartiry",
  "uslugi/balkon.html": "uslugi/",
};
const indexed = new Set();
const assets = new Set();

async function emit(output, relPath, html) {
  if (production) {
    html = html.replace(/href="([^"]*?)index\.html(?=["?#])/g, (_, dir) => `href="${dir || "./"}`);
    if (html.includes('<meta name="robots" content="index, follow">')) {
      const expected = SITE_URL + relPath.replace(/index\.html$/, "");
      if (!html.includes(`<link rel="canonical" href="${expected}">`)) throw new Error(relPath);
      indexed.add(expected);
    }
    // Копировать только медиа, используемые первой версией (включая варианты srcset).
    for (const [, attribute, value] of html.matchAll(/\s(src|srcset|poster|data-film|data-poster)="([^"]+)"/g)) {
      const paths = attribute === "srcset" ? value.split(",").map((v) => v.trim().replace(/\s+\d+w$/, "")) : [value];
      for (const path of paths) {
        const url = new URL(path, SITE_URL + relPath);
        const file = decodeURIComponent(url.pathname.slice(1));
        if (/^(media|img|работы)\//.test(file)) assets.add(file);
      }
    }
  }
  const full = join(output, relPath);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, html.replace(/[ \t]+$/gm, ""), "utf8");
}

/* ================= ГЛАВНАЯ ================= */
function apartmentCards({ eager = false } = {}) {
  const cards = apartments.filter((apartment) => apartment.photos?.length).map((apartment, index) => {
    const cover = apartment.photos[0];
    const href = `proekty/${apartment.slug}.html`;
    return `<article class="apartment-card">
      <a class="apartment-card__link" href="${href}">
        <div class="apartment-card__image">${photoImage(cover, { loading: eager && index === 0 ? "eager" : "lazy", priority: eager && index === 0 ? "high" : "auto" })}</div>
        <h3>${apartment.title}${icon("arrow")}</h3>
      </a>
    </article>`;
  });
  return `<div class="apartment-cards">${cards.join("\n")}</div>`;
}

function featuredTour() {
  return `<div class="tour-shortcut">
    <a class="tour-shortcut__play" href="proekty/shalfey.html#tour" data-film="${apartmentTour.video}" data-poster="${apartmentTour.poster}" data-film-title="${apartmentTour.title}">
      <span class="play-symbol" aria-hidden="true"></span>
      <span><small>Видеообзор</small><strong>${apartmentTour.title}</strong></span>
    </a>
    <a class="link-arrow" href="portfolio.html#videos">Все видео ${icon("arrow")}</a>
  </div>`;
}

function cinemaStudio() {
  const stages = [
    { title: "Квартира без отделки", note: "Начинаем с обмеров и плана: где будут перегородки, мебель, свет и розетки.", src: "img/stage-0.jpg" },
    { title: "Черновые работы", note: "Прокладываем коммуникации, готовим стены и основание пола.", src: "img/stage-1.jpg" },
    { title: "Чистовая отделка", note: "Укладываем покрытия, окрашиваем стены и оформляем потолок.", src: "img/stage-2.jpg" },
    { title: "Мебель", note: "Устанавливаем встроенную мебель и расставляем основные предметы.", src: "img/stage-3.jpg" },
    { title: "Освещение", note: "Добавляем светильники и проверяем, как свет работает в комнате.", src: "img/stage-4.jpg" },
    { title: "Готовая комната", note: "Остаются текстиль, декор и приёмка результата.", src: "img/stage-5.jpg" },
  ];
  return `<section class="studio" aria-label="Ремонт квартир в Ростове-на-Дону">
  <div class="container">
    <h1 class="sr-only">Квартира под ключ в Ростове-на-Дону</h1>
    <div class="room" data-mode="cover" id="assembly" aria-label="Визуализация ремонта комнаты">
      <div class="room__stage-frame"><div class="room__viewer">
        <div class="cinema-cover">
          <img src="img/stage-5.jpg" alt="Визуализация гостиной после отделки" width="1024" height="572" fetchpriority="high">
          <div class="cinema-cover__copy">
            <p class="cinema-cover__title" aria-hidden="true">Квартира под ключ</p>
            <p>Ремонт квартир в Ростове-на-Дону.</p>
            <div class="cinema-cover__actions">
              <a href="#objects" class="btn">Смотреть работы</a>
              <a href="tseny.html#raschet" class="cinema-cover__price">Рассчитать стоимость</a>
            </div>
          </div>
        </div>
        <div class="room__compare" hidden>
          <img class="room__image" src="img/stage-5.jpg" width="1024" height="572" alt="Визуализация гостиной с паркетом, диваном и светильниками" fetchpriority="high">
          <img class="room__image room__before" src="img/stage-0.jpg" width="1024" height="572" alt="Та же гостиная с бетонным полом и стенами без отделки" fetchpriority="high">
          <span class="room__side room__side--left" aria-hidden="true">До</span>
          <span class="room__side room__side--right" aria-hidden="true">После</span>
          <label class="sr-only" for="room-reveal">Сравнить комнату до и после ремонта</label>
          <input type="range" id="room-reveal" min="0" max="100" value="31" step="1" hidden>
          <span class="room__divider" aria-hidden="true"><span class="room__grip">${icon("arrow")}${icon("arrow")}</span></span>
        </div>
        <div class="room__sequence" hidden>
          ${stages.map((stage, i) => `<img class="assembly__frame${i === 0 ? " is-active" : ""}" src="${stage.src}" width="1024" height="572" alt="${stage.title}" data-note="${stage.note}" loading="lazy">`).join("")}
        </div>
      </div></div>
      <div class="room__toolbar">
        <p>Визуализация ремонта</p>
        <div class="room__modes" role="group" aria-label="Режим просмотра" hidden>
          <button type="button" data-room-mode="cover" aria-pressed="true">Интерьер</button>
          <button type="button" data-room-mode="compare" aria-pressed="false">До и после</button>
          <button type="button" data-room-mode="sequence" aria-pressed="false">По этапам</button>
        </div>
      </div>
      <div class="room__steps" hidden>
        <div class="room__description" aria-live="polite"><h2 id="assembly-caption">${stages[0].title}</h2><p id="assembly-note">${stages[0].note}</p></div>
        <div class="room__controls"><label for="assembly-range">Этап <output id="assembly-counter" for="assembly-range">1 из 6</output></label><input id="assembly-range" type="range" min="0" max="5" step="1" value="0"><button type="button" class="btn" id="assembly-next">Следующий этап</button></div>
      </div>
    </div>
  </div>
</section>`;
}

function lightStudio() {
  const frames = Array.from({ length: 6 }, (_, i) => `<img class="renovation__frame" src="img/room/stage-${i}.webp" srcset="img/room/stage-${i}-840.webp 840w, img/room/stage-${i}.webp 1672w" sizes="(max-width: 600px) 145vw, (max-width: 760px) 100vw, 90vw" width="1672" height="941" alt="" decoding="async" fetchpriority="${i === 0 || i === 5 ? "high" : "low"}">`).join("\n");
  return `<section class="studio studio--album" aria-labelledby="studio-title">
    <div class="container">
      <div class="studio__intro">
        <div class="studio__place"><h1 id="studio-title">Ремонт квартир <span>под ключ в Ростове-на-Дону</span></h1></div>
        <div class="studio__actions"><a class="btn btn--sun" href="tseny.html#raschet">Рассчитать стоимость</a><a class="studio__work-link" href="#objects">Смотреть работы</a></div>
      </div>
      <div class="renovation" id="assembly">
        <div class="renovation__picture" role="img" aria-label="Визуализация одной гостиной, от бетонных стен до готового интерьера">${frames}</div>
        <div class="renovation__controls" hidden>
          <div class="renovation__scrub"><span aria-hidden="true">Без отделки</span><input type="range" id="renovation-progress" aria-label="Ход ремонта гостиной" min="0" max="100" step="0.25" value="100"><span aria-hidden="true">Под ключ</span></div>
          <button class="renovation__expand" type="button" aria-label="Развернуть комнату" title="Развернуть комнату" aria-haspopup="dialog" aria-controls="renovation-dialog" hidden>${icon("expand")}</button>
        </div>
      </div>
      <dialog id="renovation-dialog" class="renovation-dialog" aria-label="Просмотр комнаты"></dialog>
    </div>
  </section>`;
}

function buildHome(edition) {
  const featured = ["novostroyka", "kapitalnyy-remont", "kosmeticheskiy-remont"].map((slug) => serviceBySlug[slug]);
  const electrical = workGroups.find((group) => group.id === "electrical");
  const plumbing = workGroups.find((group) => group.id === "plumbing");
  const cinema = edition === "cinema";
  const body = `
${cinema ? cinemaStudio() : lightStudio()}
<section class="section home-work" id="objects">
  <div class="container">
    ${sectionHead({ title: "Квартиры после ремонта", link: { href: "portfolio.html", label: "Все работы" }, row: true })}
    ${apartmentCards()}
    ${featuredTour()}
    <dialog class="film-player" aria-labelledby="film-title">
      <div class="film-player__head"><h2 id="film-title">Видео с объекта</h2><button type="button" aria-label="Закрыть видео">×</button></div>
      <video controls muted playsinline preload="metadata"></video>
    </dialog>
  </div>
</section>
<section class="section section--alt home-services">
  <div class="container">
    ${sectionHead({ title: "Варианты ремонта", link: { href: "tseny.html", label: "Цены и расчёт" }, row: true })}
    <div class="repair-list">${featured.map((s, i) => `
      <a class="repair-row" href="uslugi/${s.slug}.html">
        <div><h3>${s.menu}</h3><p>${["Отделать квартиру от застройщика.", "Заменить отделку, трубы и проводку.", "Освежить стены, полы и потолки."][i]}</p></div>
        ${servicePrice(s)}${icon("arrow")}
      </a>`).join("")}</div>
    <nav class="section-jumps" aria-label="Другие услуги"><a href="uslugi/index.html#works">Отдельные работы</a><a href="uslugi/index.html">Все услуги</a></nav>
  </div>
</section>
<section class="section fieldwork">
  <div class="container">
    ${sectionHead({ title: "Инженерные работы" })}
    <div class="process-photos">
      <a href="portfolio.html#work-electrical">${photoImage(electrical.photos[1])}<span>Электрика ${icon("arrow")}</span></a>
      <a href="portfolio.html#work-plumbing">${photoImage(plumbing.photos[4])}<span>Сантехника ${icon("arrow")}</span></a>
    </div>
  </div>
</section>
${ctaBlock({ title: "Обсудить ремонт" })}`;
  return page({ edition, title: site.baseTitle, description: "Ремонт квартир под ключ в Ростове-на-Дону. Сравните варианты для новостроек и вторичного жилья, посмотрите готовые квартиры и рассчитайте стоимость по площади.", active: "index", canonical: SITE_URL, body });
}

/* ================= КАТАЛОГ УСЛУГ ================= */
function buildServicesIndex(edition) {
  const photos = {
    turnkey: workGroups.find((g) => g.id === "tile").photos[3],
    works: workGroups.find((g) => g.id === "electrical").photos[3],
  };
  const groups = categories.map((cat) => {
    const list = services.filter((s) => s.category === cat.id);
    const photo = photos[cat.id];
    return `<section class="catalog-group" id="${cat.id}">
      <div class="container catalog-spread">
        <h2>${cat.title}</h2>
        ${photoImage(photo, { base: "../", className: "catalog-spread__photo", loading: cat.id === "turnkey" ? "eager" : "lazy", priority: cat.id === "turnkey" ? "high" : "auto" })}
        ${serviceGrid(list, "")}
      </div>
    </section>`;
  }).join("\n");

  const body = `
${breadcrumbs([
  { href: "../index.html", label: "Главная" },
  { label: "Услуги" },
])}

<header class="catalog-title container"><h1>Услуги по ремонту</h1>
  <nav aria-label="Категории услуг">${categories.map((cat) => `<a href="#${cat.id}">${cat.title}</a>`).join("")}</nav>
</header>

${groups}

${ctaBlock({ base: "../" })}`;

  return page({ edition,
    title: `Ремонт и отделочные работы в Ростове-на-Дону | ${site.name}`,
    description: "Ремонт новостроек и вторичного жилья в Ростове-на-Дону, косметический ремонт и отдельные работы. Цены за работу и с материалами.",
    base: "../",
    active: "uslugi/",
    canonical: SITE_URL + "uslugi/",
    body,
  });
}

/* ================= СТРАНИЦА УСЛУГИ ================= */
function buildService(s, edition) {
  const examples = s.examples.map((id) => workGroups.find((group) => group.id === id));
  const workLinks = examples.map((group) => `<a href="../portfolio.html#work-${group.id}">${group.title}</a>`);
  if (["plitka", "santehnika"].includes(s.slug)) {
    workLinks.push('<a href="../proekty/dushevaya.html">Душевая с отделкой под дерево</a>');
  }
  if (!workLinks.length) workLinks.push('<a href="../portfolio.html">Фото и видео наших работ</a>');
  const prices = s.offers?.map((offer) => ({ n: offer.label, u: "м²", p: offer.amount }));
  const includes = s.includes
    .map(
      (it) => `<li>
        <span class="includes__mark">${icon("check")}</span>
        <div><b>${it.t}</b><p>${it.d}</p></div>
      </li>`
    )
    .join("\n      ");

  const body = `
${breadcrumbs([
  { href: "../index.html", label: "Главная" },
  { href: "index.html", label: "Услуги" },
  { label: s.menu },
])}

${pageHero({
  title: edition === "light" ? s.title.replace("Электромонтаж", "Электро&shy;монтаж").replace("Сантехническ", "Сан&shy;техническ") : s.title,
  lead: s.lead,
  facts: s.offers ? s.offers.map((offer) => ({ b: offer.price, s: offer.label })) : [{ b: s.price, s: s.category === "works" ? "единица расчёта уточняется" : "стоимость работ" }],
  photo: s.photo,
  priceHref: s.offers ? `../tseny.html?usluga=${s.slug}#raschet` : "",
  base: "../",
})}

<!-- ===== ЧТО ВХОДИТ ===== -->
<section class="section">
  <div class="container">
    ${sectionHead({
      title: "Состав работ",
    })}
    <ul class="includes">
      ${includes}
    </ul>
    <nav class="section-jumps" aria-label="Примеры работ">${workLinks.join(" ")}</nav>
  </div>
</section>

<!-- ===== ЦЕНЫ ===== -->
<section class="section section--alt">
  <div class="container">
    ${sectionHead({
      title: "Цены на работы",
      link: { href: "../tseny.html", label: "Полный прайс-лист" },
      row: true,
    })}
    ${prices ? priceTable(prices) : `<p>${s.menu} · ${s.price}</p>`}
    <p class="price-note">${icon("doc")} ${s.category === "works" ? "Единицу расчёта и состав работ уточняем при подготовке сметы." : "Перечень работ и материалов зависит от состояния помещения."}</p>
  </div>
</section>

<!-- ===== ЭТАПЫ ===== -->
<section class="section">
  <div class="container">
    ${sectionHead({
      title: "Порядок работ",
    })}
    ${stepsBlock()}
  </div>
</section>

<!-- ===== FAQ ===== -->
<section class="section section--alt">
  <div class="container container--narrow">
    ${sectionHead({ title: "Частые вопросы" })}
    ${faqBlock(s.faq)}
  </div>
</section>

${relatedBlock(s.related, "")}

${ctaBlock({ base: "../", title: "Обсудить ремонт", subject: s.menu })}`;

  return page({ edition,
    title: `${s.title} в Ростове-на-Дону | ${site.name}`,
    description: s.offers
      ? `${s.title} в Ростове-на-Дону. ${s.offers.map((offer) => `${offer.label} ${offer.price}`).join(". ")}. Состав работ и расчёт по площади.`
      : `${s.title} в Ростове-на-Дону. ${s.lead}`,
    base: "../",
    active: "uslugi-item",
    slug: s.slug,
    canonical: `${SITE_URL}uslugi/${s.slug}.html`,
    body,
  });
}

/* ================= ПОРТФОЛИО ================= */
function buildPortfolio(edition) {
  const groups = ["tile", "bath-process", "electrical", "plumbing", "walls", "plaster"].map((id) => workGroups.find((group) => group.id === id));
  const body = `
${breadcrumbs([{ href: "index.html", label: "Главная" }, { label: "Портфолио" }])}
<header class="portfolio-heading"><div class="container portfolio-heading__row">
  <h1>Наши работы</h1>
  <nav class="portfolio-jumps" aria-label="Разделы портфолио"><a class="video-jump" href="#works">Виды работ</a><a class="video-jump" href="#videos">Видеообзоры ${icon("arrow")}</a></nav>
</div></header>
<section class="featured-apartments container" id="kvartiry" aria-label="Квартиры после ремонта">
  <h2 class="section__title section__head">Ванные комнаты после ремонта</h2>
  ${apartmentCards({ eager: true })}
  <nav class="section-jumps" aria-label="Работы в ванной"><a href="uslugi/plitka.html">Укладка плитки</a><a href="uslugi/santehnika.html">Сантехнические работы</a><a href="tseny.html#price-works">Цены на работы</a></nav>
</section>
<section class="section section--alt" id="videos"><div class="container">${sectionHead({ title: "Видео готовых квартир" })}${videoGrid()}</div></section>
<section class="section section--works" id="works"><div class="container">${sectionHead({ title: "Виды работ" })}${workGallery(groups)}</div></section>
${ctaBlock({ title: "Обсудить похожий ремонт" })}`;
  return page({ edition, title: `Фото и видео ремонта квартир в Ростове-на-Дону | ${site.name}`, description: "Фотографии ванных комнат после ремонта, видеообзоры квартир и примеры работ по укладке плитки, сантехнике, электрике и подготовке стен.", active: "portfolio", canonical: SITE_URL + "portfolio.html", body });
}

function buildApartment(apartment, next, edition) {
  const base = "../";
  const shots = (apartment.photos || []).map((photo, index) => workShot(photo, apartment.slug, base, index === 0 ? "eager" : "lazy")).join("\n");
  const film = apartment.tour ? `<div class="apartment-tour" id="tour">${projectVideo(apartment.tour, base)}</div>` : "";
  const body = `
${breadcrumbs([{ href: "../index.html", label: "Главная" }, { href: "../portfolio.html#kvartiry", label: "Наши работы" }, { label: apartment.title }])}
<section class="container apartment-story${film ? " apartment-story--tour" : ""}">
  <h1 class="page-hero__title">${apartment.title}</h1>
  ${film || `<div class="apartment-spread">${shots}</div>`}
  <nav class="section-jumps" aria-label="Услуги и цены">
    ${film ? '<a href="../uslugi/index.html">Варианты ремонта квартиры</a>' : '<a href="../uslugi/plitka.html">Укладка плитки</a><a href="../uslugi/santehnika.html">Сантехника</a>'}
    <a href="../tseny.html">Цены на ремонт</a>
  </nav>
  <nav class="apartment-bottom" aria-label="Другие работы">
    <a class="text-link" href="../portfolio.html#kvartiry">Все работы</a>
    <a class="link-arrow" href="${next.slug}.html">${next.title} ${icon("arrow")}</a>
  </nav>
</section>
${shots ? photoDialog() : ""}
${ctaBlock({ base, title: "Обсудить похожий ремонт", subject: apartment.title })}`;
  return page({ edition, base, active: "portfolio", title: `${apartment.title} — ${site.name}`,
    description: apartment.tour?.alt || apartment.photos[0].alt, canonical: SITE_URL + `proekty/${apartment.slug}.html`, body });
}

/* ================= ЦЕНЫ ================= */
function buildPrices(edition) {
  const estimateServices = services.filter((s) => s.offers);
  const tables = categories
    .map((cat, ci) => {
      const list = services.filter((s) => s.category === cat.id);
      const rows = list.map((service) => `<tr><th scope="row"><a href="uslugi/${service.slug}.html">${service.menu}</a></th><td class="price-table__value">${servicePrice(service)}</td></tr>`);
      return `<section class="section price-category${ci % 2 ? " section--alt" : ""}" id="price-${cat.id}">
  <div class="container">
    ${sectionHead({ title: cat.title, note: cat.note })}
    <div class="price-table__wrap">
      <table class="price-table">
        <thead><tr><th scope="col">Услуга</th><th scope="col">Стоимость</th></tr></thead>
        <tbody>
        ${rows.join("\n        ")}
        </tbody>
      </table>
    </div>
  </div>
</section>`;
    })
    .join("\n\n");

  const body = `
${breadcrumbs([{ href: "index.html", label: "Главная" }, { label: "Цены" }])}

${pageHero({
  title: "Цены на ремонт квартир",
  lead: "",
  cta: false,
})}
<div id="raschet" class="container estimate-wrap">
  <section class="estimate" aria-labelledby="estimate-title" hidden>
    <div class="estimate__inputs">
      <h2 id="estimate-title">Расчёт по площади</h2>
      <div class="estimate__fields">
        <label class="estimate__type">Вид ремонта<select id="estimate-type">${estimateServices.map((service) => `<option value="${service.slug}" data-offers='${JSON.stringify(service.offers)}'${service.slug === "novostroyka" ? " selected" : ""}>${service.menu}</option>`).join("")}</select></label>
        <label>Что включить<select id="estimate-package"></select></label>
        <label>Площадь, м²<input id="estimate-area" type="number" inputmode="decimal" min="0.01" step="any" value="50"></label>
      </div>
    </div>
    <div class="estimate__sum">
      <span id="estimate-label">Стоимость ремонта</span>
      <output id="estimate-total" for="estimate-type estimate-package estimate-area"></output>
      <small id="estimate-detail"></small>
      <p>Уточним смету после замера.</p>
    </div>
  </section>
  <nav class="section-jumps" aria-label="Разделы прайса">${categories.map((c) => `<a href="#price-${c.id}">${c.title}</a>`).join("")}</nav>
</div>

${tables}

<section class="section section--alt">
  <div class="container container--narrow">
    ${sectionHead({ title: "Как рассчитать стоимость" })}
    ${faqBlock([
      { q: "Как работает калькулятор?", a: "Площадь квартиры умножается на ставку выбранного варианта. Если ставка указана со словом «от», результат показывает начальную стоимость." },
      { q: "Как сравнить стоимость с материалами и без них?", a: "Укажите одну и ту же площадь и переключите вариант расчёта. Конкретные материалы, объёмы и подготовку основания уточняем по объекту." },
    ])}
    <nav class="section-jumps" aria-label="Примеры ремонта"><a href="portfolio.html#videos">Видео квартир после ремонта</a><a href="portfolio.html#kvartiry">Отделка ванных комнат</a></nav>
  </div>
</section>

${ctaBlock({ title: "Обсудить смету" })}`;

  return page({ edition,
    title: `Цены на ремонт квартир в Ростове-на-Дону за м² | ${site.name}`,
    description: "Цены на ремонт квартир в Ростове-на-Дону с материалами и за работу. Калькулятор по площади для новостроек, вторичного жилья и косметического ремонта.",
    active: "tseny",
    canonical: SITE_URL + "tseny.html",
    body,
  });
}

/* ================= О КОМПАНИИ ================= */
function buildAbout(edition) {
  const walls = workGroups.find((group) => group.id === "walls");
  const plumbing = workGroups.find((group) => group.id === "plumbing");
  const principles = [
    { t: "Сначала разбираемся в задаче", d: "Обсуждаем планировку, привычки и бюджет. Например, где будет рабочий стол, сколько розеток нужно на кухне и что делать со старой отделкой." },
    { t: "Записываем договорённости", d: "В смете фиксируем объём работ, материалы и стоимость. Если планы меняются, сначала согласуем новую задачу и её цену." },
    { t: "Показываем то, что будет скрыто", d: "В портфолио можно увидеть проводку и трубы до отделки." },
    { t: "Принимаем работу вместе", d: "Проходим по помещениям, проверяем отделку, свет и сантехнику." },
  ];
  const body = `
${breadcrumbs([{ href: "index.html", label: "Главная" }, { label: "О компании" }])}
${pageHero({
  title: `Команда «${site.name}»`,
  lead: `С ${site.since} года мы строим частные дома, проектируем и ремонтируем квартиры, дома и коммерческие помещения. За плечами нашей команды мастеров и дизайнеров десятки готовых объектов. Ведём каждый от первых чертежей до приёмки.`,
  photo: walls.photos[1],
})}
<section class="section section--alt">
  <div class="container approach">
    <div><h2 class="section__title">От замера до приёмки</h2></div>
    <ul class="principles">${principles.map((p) => `<li class="principle"><h3>${p.t}</h3><p>${p.d}</p></li>`).join("")}</ul>
  </div>
</section>
<section class="section">
  <div class="container about-detail">
    <figure>${photoImage(plumbing.photos[0])}</figure>
    <div><h2 class="section__title">Показываем скрытые работы</h2><p class="section__note">В альбоме собраны фотографии труб и коллекторов до отделки.</p><a href="portfolio.html#work-plumbing" class="text-link">Рассмотреть инженерные работы</a></div>
  </div>
</section>
${ctaBlock({ title: "Обсудить ремонт" })}`;
  return page({ edition,
    title: `О компании — как работает ${site.name}`,
    description: `Как мы обсуждаем ремонт, согласуем смету, показываем скрытые работы и принимаем результат. Фотографии работ ${site.name} в Ростове-на-Дону.`,
    active: "o-kompanii", canonical: SITE_URL + "o-kompanii.html", body,
  });
}

/* ================= КОНТАКТЫ ================= */
function buildContacts(edition) {
  const body = `
${breadcrumbs([{ href: "index.html", label: "Главная" }, { label: "Контакты" }])}
${pageHero({ title: "Контакты", lead: "", cta: false })}
<div class="container contact-layout">
${site.email ? `<section class="section section--contact-details">
  <div class="container">
    <ul class="contact-grid">
      <li class="contact-card"><h2>Позвонить</h2><p class="contact-card__value"><a href="${site.phoneHref}">${site.phone}</a></p><p class="contact-card__note">${site.hours}</p></li>
      <li class="contact-card"><h2>Написать</h2><p class="contact-card__value"><a href="mailto:${site.email}">${site.email}</a></p><p class="contact-card__note">Можно приложить план квартиры</p></li>
      ${site.address ? `<li class="contact-card"><h2>Встретиться</h2><p class="contact-card__value">${site.address}</p><p class="contact-card__note">По предварительной договорённости</p></li>` : ""}
    </ul>
  </div>
</section>` : ""}
${ctaBlock({ title: site.email ? "Письмо о ремонте" : site.city, note: site.email ? "" : "Телефон и почта появятся после подтверждения.", showContacts: false })}
</div>`;
  return page({ edition, title: `Контакты — ${site.name}, Ростов-на-Дону`, description: !site.email ? `Контакты ${site.name} в Ростове-на-Дону.` : `Телефон, почта и форма обращения ${site.name}. Обсудите ремонт квартиры в Ростове-на-Дону.`, active: "kontakty", canonical: SITE_URL + "kontakty.html", body });
}

/* ================= ПРОВЕРКИ ================= */
function validate() {
  const problems = [];
  const slugs = new Set(services.map((s) => s.slug));

  services.forEach((s) => {
    if (!categories.some((c) => c.id === s.category)) problems.push(`${s.slug}: неизвестная категория "${s.category}"`);
    s.related.forEach((r) => {
      if (!slugs.has(r)) problems.push(`${s.slug}: смежная услуга "${r}" не существует`);
      if (r === s.slug) problems.push(`${s.slug}: ссылается сама на себя`);
    });
    if (!s.faq.length) problems.push(`${s.slug}: нет вопросов в FAQ`);
    if (!s.price) problems.push(`${s.slug}: пустой прайс`);
  });

  const dup = services.map((s) => s.slug).filter((v, i, a) => a.indexOf(v) !== i);
  if (dup.length) problems.push(`Повторяющиеся slug: ${dup.join(", ")}`);

  return problems;
}

/* ================= ЗАПУСК ================= */
const problems = validate();
if (problems.length) {
  console.error("Ошибки в данных:\n  " + problems.join("\n  "));
  process.exit(1);
}

async function buildEdition(edition, output) {
  await emit(output, "index.html", buildHome(edition));
  await emit(output, "uslugi/index.html", buildServicesIndex(edition));
  for (const service of services) {
    await emit(output, `uslugi/${service.slug}.html`, buildService(service, edition));
  }
  // Запасные HTML-переходы для статического хостинга. Серверные 301 строятся по той же карте.
  for (const [path, target] of Object.entries(legacy)) {
    const href = target === "uslugi/" ? "./" : "../" + target;
    const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="robots" content="noindex, follow"><meta http-equiv="refresh" content="0;url=${href}"><link rel="canonical" href="${SITE_URL + target.split("#")[0]}"><title>Страница переехала | ${site.name}</title></head><body><a href="${href}">Перейти на страницу</a></body></html>`;
    await emit(output, path, html);
  }
  await emit(output, "portfolio.html", buildPortfolio(edition));
  for (const [index, apartment] of apartments.entries()) {
    const next = apartments[(index + 1) % apartments.length];
    await emit(output, `proekty/${apartment.slug}.html`, buildApartment(apartment, next, edition));
  }
  await emit(output, "tseny.html", buildPrices(edition));
  await emit(output, "o-kompanii.html", buildAbout(edition));
  await emit(output, "kontakty.html", buildContacts(edition));
}

async function buildProduction() {
  const directory = join(ROOT, "dist", preview ? "preview" : "production");
  const output = join(directory, "public");
  const host = new URL(SITE_URL).hostname;
  const legalPages = new Map();
  for (const { href, label } of legalDocs) {
    let html = await readFile(join(ROOT, href), "utf8");
    if (preview) {
      html = html.replace(/<main\b[\s\S]*<\/body>/, `<main class="lp-wrap"><h1>${label}</h1><p>Документ на согласовании.</p></main></body>`);
    } else if (/data-demo-legal|Иванов Иван Иванович|616512345678|321619600123456|310-10-90|Стачки, д\. 20/i.test(html) ||
        (host !== "rostov-remont.ru" && html.includes("rostov-remont.ru"))) {
      throw new Error(`Согласуйте документ ${href} для рабочего сайта.`);
    }
    legalPages.set(href, html.replace("</head>", `<link rel="canonical" href="${SITE_URL + href}">\n</head>`));
  }
  await buildEdition("light", output);
  for (const [path, html] of legalPages) await emit(output, path, html);
  for (const file of ["css", "js", "fonts", ...assets]) {
    await cp(join(ROOT, file), join(output, file), { recursive: true });
  }
  const urls = Array.from(indexed, (url) => `  <url><loc>${url}</loc></url>`).join("\n");
  await writeFile(join(output, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`);
  await writeFile(join(output, "robots.txt"), `User-agent: *
Allow: /

Sitemap: ${SITE_URL}sitemap.xml
`);
  const redirects = { "index.html": "", "uslugi/index.html": "uslugi/", "uslugi": "uslugi/", ...legacy };
  const rules = Object.entries(redirects).map(([from, to]) => {
    const [path, hash] = to.split("#");
    return `  redir /${from} "/${path}{?query}${hash ? "#" + hash : ""}" 301`;
  }).join("\n");
  const address = preview ? "http://127.0.0.1:4390" : SITE_URL.slice(0, -1);
  await writeFile(join(directory, "Caddyfile"), `${preview ? "{\n  admin off\n}\n" : ""}${address} {
${preview ? "  bind 127.0.0.1" : ""}
  root * public
${rules}
  file_server
}
`);
  console.log(`Канонических страниц в Sitemap — ${indexed.size} для ${SITE_URL} в ${output}`);
}

if (production) {
  await buildProduction();
} else {
  await buildEdition("light", ROOT);

  // Автономный второй вариант: все относительные ссылки работают и в отдельной папке.
  const cinemaOutput = join(ROOT, "dist", "cinema");
  await mkdir(cinemaOutput, { recursive: true });
  for (const dir of ["css", "fonts", "img", "js", "media", "работы"]) {
    await cp(join(ROOT, dir), join(cinemaOutput, dir), { recursive: true });
  }
  for (const { href } of legalDocs) {
    const legal = await readFile(join(ROOT, href), "utf8");
    await emit(cinemaOutput, href, legal.replace('<html lang="ru" data-edition="light">', '<html lang="ru" data-edition="cinema">'));
  }
  await buildEdition("cinema", cinemaOutput);
  console.log("Собраны светлая и кинематографическая версии.");
}
