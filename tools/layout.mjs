/**
 * Каркас страницы: <head>, шапка, выезжающее меню, подвал.
 * Каждая страница получает `ctx` с полем `base` — префиксом до корня
 * ("" для корневых страниц, "../" для страниц внутри /uslugi/).
 */

import { site, icons, services, categories, mainNav, legalDocs, production, serviceBySlug, siteUrl } from "./site.data.mjs";

// Версия ссылок на css/js. Поднимается при изменении стилей или скриптов,
// чтобы у вернувшихся посетителей не осталась старая версия в кэше.
export const ASSET_VERSION = "41";

/** Иконка в единой обёртке: тонкая линия, наследует цвет текста. */
export const icon = (name, cls = "") =>
  `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ""}</svg>`;

const logo = (base, modifier = "") =>
  `<a href="${base}index.html" class="logo${modifier}" aria-label="${site.name}, на главную"><span class="wordmark" aria-hidden="true">rostov<span class="wordmark__slash">/</span>remont</span></a>`;

/* ===== <head> ===== */
function head({ title, description, base, canonical, edition, slug }) {
  const indexable = production && edition === "light";
  const verification = indexable && canonical === siteUrl ? process.env.YANDEX_VERIFICATION : "";
  if (verification && !/^[a-zA-Z0-9_-]+$/.test(verification)) throw new Error("Invalid Yandex verification code");
  const service = serviceBySlug[slug];
  const schema = {
    "@context": "https://schema.org", "@type": "WebPage",
    url: canonical, name: title, description, inLanguage: "ru",
    isPartOf: { "@type": "WebSite", name: site.name, url: siteUrl },
  };
  if (service) schema.mainEntity = {
    "@type": "Service", name: service.title, areaServed: site.city,
    provider: { "@type": "Organization", name: site.name, url: siteUrl },
  };
  const favicon = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#d9bc8c"/><path d="M9 22V13l7-5 7 5v9" fill="none" stroke="#292722" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
  return `  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <meta name="robots" content="${indexable ? "index, follow" : "noindex, follow"}">
  ${indexable ? `<script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>` : ""}
  ${verification ? `<meta name="yandex-verification" content="${verification}">` : ""}
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#ffffff">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="ru_RU">${canonical ? `\n  <link rel="canonical" href="${canonical}">` : ""}
  <link rel="preload" href="${base}fonts/golos-text-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${base}fonts/fonts.css?v=${ASSET_VERSION}">
  <link rel="stylesheet" href="${base}css/style.css?v=${ASSET_VERSION}">
  <link rel="icon" href="${favicon}">`;
}

/* ===== Шапка ===== */
function header(ctx) {
  const { base, active } = ctx;
  const links = mainNav
    .filter((l) => l.label !== "Главная")
    .map((l) => {
      const id = l.href.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "") || "index";
      const is = active === id || (active === "uslugi-item" && id === "uslugi/");
      return `<a href="${base + l.href}" class="nav__link${is ? " is-active" : ""}"${is ? ' aria-current="page"' : ""}>${l.label}</a>`;
    })
    .join("\n        ");

  return `<header class="header" id="header">
  <div class="container header__inner">
    ${logo(base)}

    <nav class="nav" aria-label="Основная навигация">
        ${links}
    </nav>
    <div class="header__actions">
      <a href="${site.phoneHref}" class="header__phone">${site.phone}<small>${site.hours}</small></a>
      <a href="#zayavka" class="header__cta">Обсудить ремонт</a>
      <button type="button" class="menu-btn" id="menu-open" aria-label="Открыть меню" aria-haspopup="dialog" aria-expanded="false" aria-controls="drawer">
        <span class="menu-btn__bars" aria-hidden="true"><span></span><span></span><span></span></span>
        <span class="menu-btn__label">Меню</span>
      </button>
    </div>
  </div>
</header>`;
}

/* ===== Выезжающая панель справа ===== */
function drawer(ctx) {
  const { base, active } = ctx;

  const sections = mainNav
    .map((l) => {
      const id = l.href.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "") || "index";
      const is = active === id || (active === "uslugi-item" && id === "uslugi/");
      return `<a href="${base + l.href}" class="drawer__section-link${is ? " is-active" : ""}"${is ? ' aria-current="page"' : ""}>${l.label}</a>`;
    })
    .join("\n          ");

  return `<div class="drawer-overlay" id="drawer-overlay" hidden></div>
<aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Меню сайта" hidden>
  <div class="drawer__head">
    ${logo(base, " logo--light")}
    <button type="button" class="drawer__close" id="menu-close" aria-label="Закрыть меню">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
    </button>
  </div>

  <div class="drawer__body">
    <nav class="drawer__sections" aria-label="Разделы сайта">
          ${sections}
    </nav>
  </div>

  <div class="drawer__foot">
    <a href="${site.phoneHref}" class="drawer__phone">${site.phone}</a>
    <span class="drawer__hours">${site.hours}</span>
    <a href="${base}kontakty.html" class="btn btn--gold btn--full">Обсудить ремонт</a>
  </div>
</aside>`;
}

/* ===== Подвал =====
   Здесь же полный список услуг обычными ссылками — это и карта сайта
   для поисковика, и запасная навигация, если панель не откроется. */
function footer(ctx) {
  const { base } = ctx;

  const columns = categories
    .map((cat) => {
      const items = services
        .filter((s) => s.category === cat.id)
        .map((s) => `<a href="${base}uslugi/${s.slug}.html">${s.menu}</a>`)
        .join("\n        ");
      return `<div class="footer__col">
        <h3>${cat.title}</h3>
        ${items}
      </div>`;
    })
    .join("\n      ");

  const pages = mainNav
    .map((l) => `<a href="${base + l.href}">${l.label}</a>`)
    .join("\n        ");

  return `<footer class="footer">
  <div class="container footer__top">
    <div class="footer__brand">
      ${logo(base, " logo--light")}
      <p>С ${site.since} года строим частные дома, проектируем и ремонтируем жильё и коммерческие помещения в Ростове-на-Дону.</p>
      <div class="footer__contacts">
        <a href="${site.phoneHref}" class="footer__phone">${site.phone}</a>
        <a href="mailto:${site.email}">${site.email}</a>
        ${site.address ? `<span>${site.address}</span>` : ""}
        <span>${site.hours}</span>
      </div>
    </div>
    <nav class="footer__map" aria-label="Карта сайта">
      ${columns}
      <div class="footer__col">
        <h3>Разделы</h3>
        ${pages}
      </div>
    </nav>
  </div>
  <div class="container footer__bottom">
    <nav class="footer__legal" aria-label="Правовые документы">
      ${legalDocs.map((d) => `<a href="${base}${d.href}">${d.label}</a>`).join("\n      ")}
    </nav>
    <span class="footer__copyright">© 2026 ${site.name}. Все права защищены.</span>
  </div>
</footer>`;
}

/* ===== Хлебные крошки ===== */
export function breadcrumbs(items) {
  const parts = items
    .map((it, i) => {
      const last = i === items.length - 1;
      return last
        ? `<li aria-current="page">${it.label}</li>`
        : `<li><a href="${it.href}">${it.label}</a></li>`;
    })
    .join("");
  return `<nav class="crumbs" aria-label="Хлебные крошки"><div class="container"><ol>${parts}</ol></div></nav>`;
}

/* ===== Сборка документа ===== */
export function page({ title, description, base = "", active = "", slug = "", canonical = "", body, edition = "light" }) {
  const ctx = { base, active, slug };
  return `<!DOCTYPE html>
<html lang="ru" data-edition="${edition}">
<head>
${head({ title, description, base, canonical, edition, slug })}
</head>
<body data-page="${active}">

<a href="#main" class="skip-link">К основному содержимому</a>

${header(ctx)}

${drawer(ctx)}

<main id="main">
${body}
</main>

${footer(ctx)}

<div class="toast" id="toast" role="status" aria-live="polite"></div>

${production ? "" : `<div class="cookie" id="cookie-banner" role="dialog" aria-live="polite" aria-label="Использование файлов cookie" hidden>
  <p class="cookie__text">
    Разрешить аналитические cookie? <a href="${base}legal/cookie.html">Подробнее о cookie</a>
  </p>
  <div class="cookie__actions">
    <button type="button" class="btn btn--ghost btn--sm" id="cookie-decline">Отклонить</button>
    <button type="button" class="btn btn--gold btn--sm" id="cookie-accept">Принять</button>
  </div>
</div>`}

<noscript><style>.menu-btn,.cta-form{display:none}.header__inner{height:auto;flex-wrap:wrap;padding-block:12px}.header .nav{display:flex;flex-wrap:wrap;order:3;width:100%;gap:8px 16px}</style></noscript>
<script src="${base}js/main.js?v=${ASSET_VERSION}" defer></script>
</body>
</html>
`;
}
