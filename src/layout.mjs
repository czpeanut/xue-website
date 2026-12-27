export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const DIM = { reception: [1920, 1440], lobby: [1920, 1440], classroom: [1920, 1440], 'classroom-window': [1774, 1330], counter: [1600, 1200], storefront: [1600, 1200] };
export function cover(root, name, alt, { sizes = '100vw', eager = false } = {}) {
  const [w, h] = DIM[name];
  const src = (n) => `${root}assets/img/${name}-${n}.webp`;
  const widths = { 640: 640, 1100: 1100, 1700: Math.min(1700, w) };
  return `<img src="${src(1100)}" srcset="${Object.entries(widths).map(([n, r]) => `${src(n)} ${r}w`).join(', ')}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
}

export const mark = (cls = 'mark') => `<svg class="${cls}" viewBox="0 0 120 60" aria-hidden="true"><g><path opacity=".5" d="M6 6.500Q38 10 58.300 39Q40 20 13.500 18Z"/><path opacity=".75" d="M3 26.500Q36 22 58.200 44V46.300Q36 32 9.500 37.600Z"/><path d="M2 42.600Q38 35 60 52V56Q40 48 8.500 53Z"/></g><g transform="matrix(-1 0 0 1 120 0)"><path opacity=".5" d="M6 6.500Q38 10 58.300 39Q40 20 13.500 18Z"/><path opacity=".75" d="M3 26.500Q36 22 58.200 44V46.300Q36 32 9.500 37.600Z"/><path d="M2 42.600Q38 35 60 52V56Q40 48 8.500 53Z"/></g></svg>`;

export const address = (b) => `${b.region}${b.district}${b.street}`;
export const hoursText = (b) => b.hours.map((h) => `${h.label} ${h.open ? `${h.open}–${h.close}` : '公休'}`);

function businessLd(site, b, description) {
  return {
    '@type': ['EducationalOrganization', 'LocalBusiness'], '@id': `${site.url}/#${b.slug}`,
    name: b.fullName, alternateName: [site.name, site.nameEn], url: `${site.url}/branches/${b.slug}/`,
    description,
    logo: `${site.url}/assets/favicon.svg`, image: `${site.url}/assets/img/og.jpg`, telephone: b.phoneIntl,
    address: { '@type': 'PostalAddress', addressCountry: 'TW', addressRegion: b.region, addressLocality: b.district, postalCode: b.postalCode, streetAddress: b.street },
    geo: { '@type': 'GeoCoordinates', latitude: b.lat, longitude: b.lng }, hasMap: b.map,
    ...(b.hours.length && { openingHoursSpecification: b.hours.filter((h) => h.open).map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days, opens: h.open, closes: h.close })) }),
    areaServed: [`${b.region}${b.district}`, b.region],
    sameAs: [site.social.facebook, site.social.instagram],
  };
}

function breadcrumbLd(crumbs, site) {
  return { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${site.url}/${p.split('/').map(encodeURIComponent).join('/')}` })) };
}

export function layout(p, { site, courses, teachers }) {
  const { root, canonical } = p;
  const b = site.mingdao;
  const here = site[p.campus || 'mingdao'];
  const crumbs = p.crumbs && [['首頁', ''], ...p.crumbs, [p.crumb || p.h1, p.path]];
  const graph = [
    { '@type': 'WebSite', '@id': `${site.url}/#website`, url: `${site.url}/`, name: site.name, alternateName: '粹學文理補習班', inLanguage: 'zh-Hant-TW' },
    businessLd(site, b, '台中烏日的國中、高中補習班，位於明道中學旁。'),
    businessLd(site, site.juren, '台中中區的國中、高中補習班，位於自由路二段。'), ...(crumbs ? [breadcrumbLd(crumbs, site)] : []), ...(p.ld ? p.ld(canonical) : []),
  ];
  const nav = [['courses/', '課程'], ...(teachers.length ? [['teachers/', '師資']] : []), ['news/', '升學情報'], ['about/', '關於粹學'], ['branches/', '分校據點'], ['contact/', '聯絡我們']];
  const current = (href) => (p.path === href ? ' aria-current="page"' : p.path.startsWith(href) ? ' aria-current="true"' : '');
  return `<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
${p.index === false ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(canonical)}">`}
${site.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(site.googleSiteVerification)}">\n` : ''}<meta property="og:type" content="${p.ogType || 'website'}">
<meta property="og:site_name" content="${site.name}">
<meta property="og:locale" content="zh_TW">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${site.url}/assets/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#73363b">
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@900&display=swap">
<link rel="stylesheet" href="${root}assets/site.css">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>
</head>
<body>
<a class="skip" href="#main">跳到主要內容</a>
<header class="top">
  <a class="brand" href="${root}">${mark()}<span>${site.name}</span></a>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav">選單</button>
  <nav id="nav" aria-label="主選單">${nav.map(([h, t]) => `<a href="${root}${h}"${current(h)}>${t}</a>`).join('')}</nav>
  <a class="tel" href="tel:${here.phoneIntl}"><small>${here.name}</small>${here.phone}</a>
</header>
<main id="main">
${crumbs ? `<nav class="crumbs wrap" aria-label="目前位置">${crumbs.slice(0, -1).map(([t, h]) => `<a href="${root}${h}">${esc(t)}</a>`).join('')}<span aria-current="page">${esc(crumbs.at(-1)[0])}</span></nav>` : ''}
${p.body}
</main>
<footer>
  <div class="wrap foot">
    <div><p class="brand">${mark()}<span>${site.name}</span></p><p>台中的國中、高中補習班，在烏日區和中區有兩個校區。</p></div>
    <div><h2>明道校</h2><address><a href="${b.map}" target="_blank" rel="noopener">${address(b)}</a><br><a href="tel:${b.phoneIntl}">${b.phone}</a></address><p>${hoursText(b).join('<br>')}</p><h2 class="gap">居仁校</h2><address><a href="${esc(site.juren.map)}" target="_blank" rel="noopener">${address(site.juren)}</a><br><a href="tel:${site.juren.phoneIntl}">${site.juren.phone}</a></address><p>${hoursText(site.juren).join('<br>')}</p></div>
    <div><h2>課程</h2><ul>${courses.map((c) => `<li><a href="${root}courses/${c.slug}/">${c.name}</a></li>`).join('')}</ul></div>
    <div><h2>追蹤我們</h2><ul><li><a href="${site.social.line}" target="_blank" rel="noopener">LINE 官方帳號</a></li><li><a href="${site.social.facebook}" target="_blank" rel="noopener">Facebook</a></li><li><a href="${site.social.instagram}" target="_blank" rel="noopener">Instagram</a></li></ul></div>
  </div>
  <p class="wrap copy">© ${new Date().getFullYear()} ${site.name} ${site.nameEn}</p>
</footer>
<nav class="dock" aria-label="快速聯絡"><a href="tel:${here.phoneIntl}">打給${here.name}</a><a href="${site.social.line}" target="_blank" rel="noopener">加 LINE</a><a href="${root}branches/">兩校地址</a></nav>
<script src="${root}assets/site.js" defer></script>
${p.scripts ? p.scripts(root) : ''}</body>
</html>
`;
}
