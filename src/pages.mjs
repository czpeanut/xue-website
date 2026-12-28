import { esc, cover, address, hoursText } from './layout.mjs';

const fmt = (d) => d.replace(/-/g, '.');
const faqList = (faq) => `<div class="faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
const postItem = (root) => (p) => `<li data-cat="${p.cat || 'guide'}"${p.guide ? ' data-guide' : ''} data-slug="${esc(p.slug)}"><a href="${root}news/${encodeURIComponent(p.slug)}/"><span class="meta">${esc(p.category)}<time datetime="${p.date}">${fmt(p.date)}</time></span><strong>${esc(p.title)}</strong><span class="ex">${esc(p.desc)}</span></a></li>`;
const cta = (root, site, h, t) => `<section class="cta"><div class="wrap"><div><h2>${h}</h2><p>${t}</p></div><p class="btns"><a class="btn light" href="${root}contact/">線上詢問</a><a class="btn line" href="tel:${site.mingdao.phoneIntl}">明道校 ${site.mingdao.phone}</a><a class="btn line" href="tel:${site.juren.phoneIntl}">居仁校 ${site.juren.phone}</a></p></div></section>`;
const hoursTable = (b) => (!b.hours.length ? `<p>營業時間請先來電確認。</p>` : `<table class="hours"><tbody>${b.hours.map((h) => `<tr><th scope="row">${h.label}</th><td>${h.open ? `${h.open}–${h.close}` : '公休'}</td></tr>`).join('')}</tbody></table>`);
const mapFrame = (b) => `<iframe class="map" title="${b.fullName} Google 地圖" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(b.mapQuery || `粹學文理 ${address(b)}`)}&amp;hl=zh-TW&amp;z=16&amp;output=embed"></iframe>`;

export const home = ({ site, courses, posts }) => {
  const b = site.mingdao;
  return {
    path: '', title: '台中烏日國中、高中補習班｜粹學文理 明道校',
    desc: `粹學文理是台中烏日的國高中補習班，就在明道中學旁。國小全面強化、私中入學特訓、明道國中專班、明道高中專班、學測與分科測驗，小班教學。電話 ${b.phone}。`,
    body: (root) => `
<section class="hero">
  <div class="say">
    <h1><span class="ln"><span>明道中學旁的</span></span><span class="ln"><span>國高中補習班</span></span></h1>
    <p>粹學文理在台中烏日和中區有兩個校區，從國小全面強化、私中入學、明道國中、明道高中，一路陪孩子準備到學測和分科測驗。小班上課，依孩子的狀況調整讀書方法。</p>
    <p class="btns"><a class="btn light" href="${root}contact/">詢問課程</a><a class="btn line" href="${root}courses/">看所有課程</a></p>
  </div>
  <div class="see">${cover(root, 'reception', '粹學文理明道校大廳，酒紅色牆面、書牆與接待櫃檯', { eager: true, sizes: '(max-width: 860px) 100vw, 58vw' })}</div>
</section>
<section class="facts"><dl class="wrap">${[b, site.juren].map((x) => `<div><dt>${x.name}</dt><dd><a href="${root}branches/${x.slug}/">${address(x)}</a><br><a href="tel:${x.phoneIntl}">${x.phone}</a></dd></div>`).join('')}<div><dt>兩校營業時間</dt><dd>${hoursText(b).slice(0, 2).join('<br>')}</dd></div></dl></section>
<section class="wrap block">
  <h2>從孩子現在的階段開始看</h2>
  <ul class="path">${courses.map((c) => `<li><a href="${root}courses/${c.slug}/"><b>${c.stage}</b><span><strong>${c.name}</strong>${c.summary}</span></a></li>`).join('')}</ul>
</section>
<section class="board"><div class="wrap">
  <h2>116 年升學考試倒數</h2><svg class="chalk" viewBox="0 0 300 14" aria-hidden="true"><path pathLength="1" d="M3 8C52 3 96 11 148 6S248 4 297 9"/></svg>
  <ol>${site.exams.map((e) => `<li data-start="${e.start}" data-end="${e.end}"><h3>${e.name}</h3><p class="left"></p><p>${e.label}</p></li>`).join('')}</ol>
  <p><a href="${root}news/116-exam-dates/">各科考試時間表和成績公布日</a></p>
</div></section>
<section class="space">
  <figure>${cover(root, 'lobby', '粹學文理明道校接待大廳與等候座位', { sizes: '(max-width: 860px) 100vw, 66vw' })}</figure>
  <figure>${cover(root, 'classroom', '粹學文理教室，長桌座位與大面黑板', { sizes: '(max-width: 860px) 100vw, 34vw' })}</figure>
  <div><h2>來教室看看</h2><p>照片都是明道校的實際空間。歡迎帶孩子來走一趟，坐進教室感受一下。</p><p><a href="${root}about/">更多教室照片</a></p></div>
</section>
<section class="wrap block">
  <div class="head"><h2>升學情報</h2><a href="${root}news/">看全部文章</a></div>
  <ul class="posts">${posts.slice(0, 3).map(postItem(root)).join('')}</ul>
</section>
<section class="wrap block two">
  <h2>家長常問的問題</h2>
  ${faqList([
    ['粹學文理在哪裡？', `<a href="${root}branches/mingdao/">明道校</a>在${address(b)}，和明道中學同一條路，學生放學後可以走路過來。<a href="${root}branches/juren/">居仁校</a>在${address(site.juren)}，和居仁國中同在自由路上。`],
    ['有哪些年級的課程？', `目前有${courses.map((c) => `<a href="${root}courses/${c.slug}/">${c.name}</a>`).join('、')}，涵蓋國小到高三。`],
    ['週末有開門嗎？', '兩個校區時間相同：週六 09:30–17:00，週日公休；平日是下午 3 點到晚上 10 點。'],
    ['第一次詢問要準備什麼？', '孩子的學校、年級、想加強的科目就夠了。方便的話，帶最近一次段考的考卷，談起來會更具體。'],
  ])}
</section>
${cta(root, site, '先聊聊孩子現在的狀況', '告訴我們學校、年級和想加強的科目，我們再一起看適合哪個班。')}`,
  };
};

export const courseIndex = ({ site, courses }) => ({
  path: 'courses/', h1: '課程介紹', crumbs: [], title: '國小、國中、高中補習課程｜明道專班・學測｜粹學文理',
  desc: '粹學文理課程一覽：國小全面強化、私中入學特訓、明道國中專班、明道高中專班、高中升大學（學測、分科測驗）。台中烏日明道中學旁，小班教學。',
  body: (root) => `
<div class="wrap lead"><h1>課程介紹</h1><p>從國小打基礎到高三考大學，依孩子的年級和目標選課。不確定該上哪一班，直接問我們就好。</p></div>
<section class="wrap block tight"><ul class="path long">${courses.map((c) => `<li><a href="${root}courses/${c.slug}/"><b>${c.stage}</b><span><strong>${c.name}</strong>${c.lead}<em>適合：${c.who}</em></span></a></li>`).join('')}</ul></section>
${cta(root, site, '不確定該選哪一班？', '帶孩子最近一次的考卷來，我們從失分的地方開始談。')}`,
});

const guidesOf = (c, guides) => (c.guides || []).map((s) => guides.find((g) => g.slug === s)).filter(Boolean);
export const course = (c, { site, courses, guides, exams }) => ({
  path: `courses/${c.slug}/`, h1: c.h1, crumb: c.name, crumbs: [['課程介紹', 'courses/']], title: c.title, desc: c.desc,
  ld: (url) => [{ '@type': 'Course', name: c.name, description: c.desc, url, inLanguage: 'zh-Hant-TW', provider: { '@id': `${site.url}/#mingdao` }, audience: { '@type': 'EducationalAudience', educationalRole: 'student', audienceType: c.who } }],
  body: (root) => `
<div class="wrap lead"><h1>${c.h1}</h1><p>${c.lead}</p></div>
<div class="wrap cols">
<article class="prose">
${c.sections.map((s) => `<section><h2>${s.h}</h2>${s.list ? `<ul>${s.list.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}${s.items ? s.items.map(([h, t]) => `<h3>${h}</h3><p>${t}</p>`).join('') : ''}${s.table ? `<div class="scroll"><table><thead><tr>${s.table.head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${s.table.rows.map(([h, ...r]) => `<tr><th scope="row">${h}</th>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}</section>`).join('\n')}
<section><h2>常見問題</h2>${faqList(c.faq)}</section>
${c.slug === 'mingdao-junior' && exams.length ? `<section><h2>段考考古題</h2><p>歷年明道國中數學段考題，附答案與解析，可以線上看或列印。</p><p><a href="${root}exams/">看明道國中數學段考考古題</a></p></section>` : ''}
${guidesOf(c, guides).length ? `<section><h2>延伸閱讀</h2><ul>${guidesOf(c, guides).map((g) => `<li><a href="${root}news/${g.slug}/">${esc(g.title)}</a></li>`).join('')}</ul></section>` : ''}
</article>
<aside class="side"><h2>上課地點</h2><p><a href="${root}branches/mingdao/">明道校</a><br>${address(site.mingdao)}</p>${hoursTable(site.mingdao)}<p>居仁校的開班狀況，請洽 <a href="tel:${site.juren.phoneIntl}">${site.juren.phone}</a>。</p><p class="btns"><a class="btn" href="${root}contact/?course=${c.slug}">詢問這門課</a><a class="btn ghost" href="tel:${site.mingdao.phoneIntl}">${site.mingdao.phone}</a></p><h2>其他課程</h2><ul>${c.related.map((s) => courses.find((x) => x.slug === s)).map((x) => `<li><a href="${root}courses/${x.slug}/">${x.name}</a></li>`).join('')}</ul></aside>
</div>`,
});

export const about = ({ site }) => ({
  path: 'about/', h1: '關於粹學文理', crumbs: [], title: '關於粹學文理｜台中烏日補習班的教室與教學方式',
  desc: '粹學文理（Erudition Essence Institute）是台中的國高中文理補習班，明道校位於烏日明道中學旁。看看實際的教室、大廳照片，了解小班教學的做法。',
  body: (root) => `
<div class="wrap lead"><h1>關於粹學文理</h1><p>粹學文理是台中的國高中補習班，明道校就在烏日的明道中學旁。我們陪學生從國小打穩能力，走過國中段考、高中，到考上大學的每一段。</p></div>
<div class="wide">${cover(root, 'lobby', '粹學文理明道校接待大廳', { eager: true })}</div>
<section class="wrap block two"><h2>我們怎麼教</h2><div class="prose">
<h3>小班，老師看得到每個人</h3><p>班級小，老師才看得到誰聽懂了、誰只是跟著點頭，也才有時間回頭把沒懂的地方講清楚。</p>
<h3>每個人的讀書方法不一樣</h3><p>有人缺的是觀念，有人缺的是時間分配。我們先找出卡住的原因，再調整做法，不是多寫幾份考卷而已。</p>
<h3>看長一點</h3><p>國中的基礎會影響高中，高一的習慣會影響學測。安排進度時，我們會把下一個階段也放進來想。</p></div></section>
<section class="wrap block"><h2>教室環境</h2><div class="shots">
<figure>${cover(root, 'classroom', '粹學文理教室，長桌座位與大面黑板', { sizes: '(max-width: 700px) 100vw, 50vw' })}<figcaption>教室：長桌座位和整面黑板</figcaption></figure>
<figure>${cover(root, 'classroom-window', '靠窗的教室，後方有整排置物櫃', { sizes: '(max-width: 700px) 100vw, 50vw' })}<figcaption>靠窗的教室</figcaption></figure>
<figure>${cover(root, 'reception', '粹學文理明道校櫃檯與書牆', { sizes: '(max-width: 700px) 100vw, 50vw' })}<figcaption>櫃檯和書牆</figcaption></figure>
<figure>${cover(root, 'counter', '靠牆的長吧檯桌面', { sizes: '(max-width: 700px) 100vw, 50vw' })}<figcaption>靠牆的長桌</figcaption></figure></div></section>
${cta(root, site, '歡迎來看教室', '來之前先打電話或傳 LINE 約個時間。')}`,
});

export const branches = ({ site }) => {
  const b = site.mingdao, j = site.juren;
  return {
    path: 'branches/', h1: '分校據點', crumbs: [], title: '分校據點｜台中明道校・居仁校｜粹學文理',
    desc: `粹學文理在台中有兩個校區。明道校：${address(b)}，明道中學旁，${b.phone}。居仁校：${address(j)}，${j.phone}。`,
    body: (root) => `
<div class="wrap lead"><h1>分校據點</h1><p>粹學文理在台中有兩個校區：明道校和居仁校。</p></div>
<section class="branch wrap"><div>${cover(root, 'storefront', '粹學文理明道校玻璃門面外觀', { eager: true, sizes: '(max-width: 860px) 100vw, 55vw' })}</div><div><h2><a href="${root}branches/mingdao/">明道校</a></h2><p>明道中學旁，同在烏日區中山路一段。</p><address>${address(b)}<br><a href="tel:${b.phoneIntl}">${b.phone}</a></address>${hoursTable(b)}<p class="btns"><a class="btn" href="${root}branches/mingdao/">地圖與交通</a></p></div></section>
<section class="branch wrap"><div>${mapFrame(j)}</div><div><h2><a href="${root}branches/juren/">居仁校</a></h2><p>在中區自由路二段，和居仁國中同一條路。</p><address>${address(j)}<br><a href="tel:${j.phoneIntl}">${j.phone}</a></address>${hoursTable(j)}<p class="btns"><a class="btn" href="${root}branches/juren/">地圖與交通</a></p></div></section>`,
  };
};

export const mingdao = ({ site, courses }) => {
  const b = site.mingdao;
  return {
    path: 'branches/mingdao/', h1: '粹學文理明道校', crumb: '明道校', crumbs: [['分校據點', 'branches/']],
    title: '粹學文理明道校｜明道中學旁補習班・台中烏日中山路',
    desc: `粹學文理明道校在${address(b)}，明道中學旁。平日 15:00–22:00、週六 09:30–17:00。電話 ${b.phone}，提供國小、國中、高中課程。`,
    body: (root) => `
<div class="wrap lead"><h1>粹學文理明道校</h1><p>在明道中學旁，同樣位於烏日區中山路一段，明道國中、明道高中的學生放學後走路就能到。</p></div>
<section class="branch wrap"><div>${mapFrame(b)}</div><div><h2>地址與時間</h2><address>${b.postalCode} ${address(b)}<br><a href="tel:${b.phoneIntl}">${b.phone}</a></address>${hoursTable(b)}<p class="btns"><a class="btn" href="${b.map}" target="_blank" rel="noopener">在 Google 地圖開啟</a><a class="btn ghost" href="${root}contact/">線上詢問</a></p></div></section>
<section class="wrap block two"><h2>怎麼來</h2><div class="prose"><p>導航請輸入「粹學文理 明道校」，或以明道中學為目標，沿中山路一段就能找到。玻璃門面，入口在一樓。</p></div></section>
<div class="wide">${cover(root, 'storefront', '從粹學文理明道校門口看進大廳')}</div>
<section class="wrap block two"><h2>明道校的課程</h2><ul class="path">${courses.map((c) => `<li><a href="${root}courses/${c.slug}/"><b>${c.stage}</b><span><strong>${c.name}</strong>${c.summary}</span></a></li>`).join('')}</ul></section>`,
  };
};

export const juren = ({ site, courses }) => {
  const b = site.juren;
  return {
    path: 'branches/juren/', campus: 'juren', h1: '粹學文理居仁校', crumb: '居仁校', crumbs: [['分校據點', 'branches/']],
    title: '粹學文理居仁校｜台中中區補習班・自由路二段',
    desc: `粹學文理居仁校在${address(b)}，和居仁國中同在自由路上。平日 15:00–22:00、週六 09:30–17:00。國小、國中、高中課程歡迎來電 ${b.phone} 詢問。`,
    body: (root) => `
<div class="wrap lead"><h1>粹學文理居仁校</h1><p>在台中市中區自由路二段，和居仁國中同一條路：居仁國中在自由路一段，居仁校在自由路二段。</p></div>
<section class="branch wrap"><div>${mapFrame(b)}</div><div><h2>地址與時間</h2><address>${b.postalCode} ${address(b)}<br><a href="tel:${b.phoneIntl}">${b.phone}</a></address>${hoursTable(b)}<p class="btns"><a class="btn" href="${esc(b.map)}" target="_blank" rel="noopener">在 Google 地圖開啟</a><a class="btn ghost" href="tel:${b.phoneIntl}">打電話</a></p></div></section>
<section class="wrap block two"><h2>怎麼來</h2><div class="prose"><p>導航請輸入「粹學文理 台中居仁校」。位置在自由路二段，靠近民族路口，教室在 2 樓之 1。第一次來找不到入口的話，直接打 <a href="tel:${b.phoneIntl}">${b.phone}</a>。</p></div></section>
<section class="wrap block two"><div><h2>粹學的課程</h2><p>各校區開的班不同，居仁校目前的開班狀況請先來電確認。</p></div><ul class="path">${courses.map((c) => `<li><a href="${root}courses/${c.slug}/"><b>${c.stage}</b><span><strong>${c.name}</strong>${c.summary}</span></a></li>`).join('')}</ul></section>`,
  };
};

export const newsIndex = ({ posts, site }) => ({
  path: 'news/', h1: '升學情報', crumbs: [], title: '升學情報｜台中升私中、會考、學測｜粹學文理',
  desc: '台中升私中的時程與備審準備、學測與會考日期、數學 A、B 選課建議、明道與台中各校段考日期，以及粹學文理的最新消息。',
  body: (root) => `
<div class="wrap lead"><h1>升學情報</h1><p>升私中、會考、學測的日程與準備方法，還有粹學的最新消息。</p></div>
<section class="wrap block tight"><div class="tabs" role="group" aria-label="文章分類">${[['', '全部'], ['guide', '升學指南'], ['news', '最新消息'], ['private', '私中升學'], ['study', '學習園地']].map(([k, t], i) => `<button type="button" data-cat="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
<ul class="posts" id="posts" data-samples="${site.sampleArticles.join(' ')}">${posts.map(postItem(root)).join('')}</ul><p id="none" hidden>這個分類還沒有文章。</p></section>`,
  scripts: (root) => `<script src="${root}js/supabase-config.js" defer></script>\n<script src="${root}assets/news.js" defer></script>\n`,
});

export const post = (p, { site, courses, posts }) => ({
  path: `news/${p.slug}/`, h1: p.title, crumbs: [['升學情報', 'news/']], title: `${p.title}｜粹學文理`, desc: p.desc, updated: p.updated, index: p.index, ogType: 'article',
  ld: (url) => [{ '@type': 'BlogPosting', headline: p.title, description: p.desc, datePublished: p.date, dateModified: p.updated, mainEntityOfPage: url, image: `${site.url}/assets/img/og.jpg`, inLanguage: 'zh-Hant-TW', author: { '@id': `${site.url}/#mingdao` }, publisher: { '@id': `${site.url}/#mingdao` } }],
  body: (root) => `
<div class="wrap lead post"><h1>${esc(p.title)}</h1><p class="meta">${esc(p.category)}<time datetime="${p.date}">${fmt(p.date)}</time></p></div>
<div class="wrap cols"><article class="prose">${p.html}</article>
<aside class="side"><h2>粹學文理的課程</h2><ul>${courses.map((c) => `<li><a href="${root}courses/${c.slug}/">${c.name}</a></li>`).join('')}</ul><h2>其他文章</h2><ul>${posts.filter((x) => x.slug !== p.slug).slice(0, 4).map((x) => `<li><a href="${root}news/${encodeURIComponent(x.slug)}/">${esc(x.title)}</a></li>`).join('')}</ul></aside></div>`,
});

export const contact = ({ site, courses }) => {
  const b = site.mingdao;
  return {
    path: 'contact/', h1: '聯絡我們', crumbs: [], title: `聯絡粹學文理｜電話 ${b.phone}｜台中烏日補習班`,
    desc: `想詢問課程或參觀教室，歡迎撥打明道校 ${b.phone}、居仁校 ${site.juren.phone}，或加粹學文理 LINE 官方帳號留言。`,
    body: (root) => `
<div class="wrap lead"><h1>聯絡我們</h1><p>開門時間打電話最快。不方便講電話，就用 LINE 留言。</p></div>
<div class="wrap reach"><a href="tel:${b.phoneIntl}"><span>明道校（烏日區）</span><strong>${b.phone}</strong></a><a href="tel:${site.juren.phoneIntl}"><span>居仁校（中區）</span><strong>${site.juren.phone}</strong></a><a href="${site.social.line}" target="_blank" rel="noopener"><span>LINE 官方帳號</span><strong>${site.social.lineId}</strong></a></div>
<section class="wrap block two"><div><h2>幫你寫好 LINE 訊息</h2><p>選好後按「用 LINE 傳送」，內容會帶進對話框，送出前都可以修改。這個網頁不會儲存你填的資料。</p></div>
<form id="ask" data-line="${site.social.lineId}">
<label for="grade">孩子的年級</label><select id="grade"><option value="">請選擇</option>${['國小四年級以下', '國小五年級', '國小六年級', '國一', '國二', '國三', '高一', '高二', '高三'].map((g) => `<option>${g}</option>`).join('')}</select>
<label for="school">就讀學校</label><input id="school" autocomplete="off">
<label for="course">想了解的課程</label><select id="course"><option value="">還不確定</option>${courses.map((c) => `<option data-slug="${c.slug}">${c.name}</option>`).join('')}</select>
<label for="note">想加強的科目或問題</label><textarea id="note" rows="3"></textarea>
<p class="btns"><button class="btn" type="submit">用 LINE 傳送</button><button class="btn ghost" type="button" id="copy">複製訊息</button></p><p id="said" role="status"></p></form></section>
<section class="branch wrap"><div>${mapFrame(b)}</div><div><h2>明道校</h2><address>${b.postalCode} ${address(b)}</address>${hoursTable(b)}</div></section>
<section class="branch wrap"><div>${mapFrame(site.juren)}</div><div><h2>居仁校</h2><address>${site.juren.postalCode} ${address(site.juren)}</address>${hoursTable(site.juren)}</div></section>`,
    scripts: (root) => `<script src="${root}assets/contact.js" defer></script>\n`,
  };
};

export const teachers = ({ teachers, site }) => ({
  path: 'teachers/', h1: '師資介紹', crumbs: [], title: '師資介紹｜國中、高中各科老師｜粹學文理',
  desc: `認識粹學文理的老師：${[...new Set(teachers.map((t) => t.subject))].join('、')}。台中烏日明道中學旁的國高中補習班。`,
  body: (root) => `<div class="wrap lead"><h1>師資介紹</h1></div><section class="wrap block tight"><ul class="people">${teachers.map((t) => `<li>${t.photo ? `<img src="${root}assets/teachers/${esc(t.photo)}" alt="${esc(t.name)}" loading="lazy" width="600" height="600">` : ''}<h2>${esc(t.name)}</h2><p class="meta">${esc(t.subject)}</p><p>${esc(t.bio)}</p></li>`).join('')}</ul></section>${cta(root, site, '想先認識老師？', '歡迎預約時間來教室聊聊。')}`,
});

export const notFound = ({ courses }) => ({
  path: '', file: '404.html', absolute: true, index: false, title: '找不到頁面｜粹學文理', desc: '這個網址沒有內容。',
  body: (root) => `<div class="wrap lead"><h1>找不到這個頁面</h1><p>網址可能打錯了，或頁面已經移動。可以從這裡繼續：</p></div><section class="wrap block tight"><ul class="path">${courses.map((c) => `<li><a href="${root}courses/${c.slug}/"><b>${c.stage}</b><span><strong>${c.name}</strong>${c.summary}</span></a></li>`).join('')}</ul></section>`,
});

// 剛發布、還沒產生獨立頁面的文章，先由這一頁即時讀取
export const liveArticle = () => ({
  path: '', file: 'article.html', index: false, title: '文章｜粹學文理', desc: '粹學文理文章',
  body: () => `<div id="live"><div class="wrap lead"><h1>文章載入中</h1></div></div>`,
  scripts: (root) => `<script src="${root}js/supabase-config.js" defer></script>\n<script src="https://cdn.jsdelivr.net/npm/dompurify@3.2.6/dist/purify.min.js" defer></script>\n<script src="${root}assets/article.js" defer></script>\n`,
});
