// 產生整個網站到 _site/。執行：npm run build
import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import { courses } from './src/courses.mjs';
import { layout, esc, cover } from './src/layout.mjs';
import * as pages from './src/pages.mjs';
import { loadExams, exam, examIndex } from './src/exams.mjs';

const OUT = '_site';
const read = (f) => fs.readFileSync(f, 'utf8');
const site = JSON.parse(read('data/site.json'));
site.url = (process.env.SITE_URL || site.url).replace(/\/$/, '');
const teachers = JSON.parse(read('data/teachers.json'));

const CATEGORY = { news: '最新消息', private: '私中升學專欄', study: '學習園地' };
const MIN_INDEXABLE_CHARS = 300;
// 指南可以排定發文時間（date + time，台灣時間），時間到了之後的下一次產生才會出現。BUILD_NOW 供測試用
const NOW = process.env.BUILD_NOW ? new Date(process.env.BUILD_NOW) : new Date();

const plain = (html) => sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, ' ').trim();

// 標準 Markdown 遇到「**重點。**中文」不會轉粗體，中文寫作很常見，所以自行處理
marked.use({ extensions: [{
  name: 'cjkStrong', level: 'inline',
  start: (src) => src.indexOf('**'),
  tokenizer(src) {
    const m = /^\*\*(?![\s*])([^*\n]*[^\s*])\*\*(?!\*)/.exec(src);
    return m ? { type: 'cjkStrong', raw: m[0], tokens: this.lexer.inlineTokens(m[1]) } : undefined;
  },
  renderer(t) { return `<strong>${this.parser.parseInline(t.tokens)}</strong>`; },
}] });

function renderMarkdown(md, breaks) {
  const html = sanitizeHtml(marked.parse(md || '', { breaks }), {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
    allowedAttributes: { a: ['href'], img: ['src', 'alt'], th: ['align'], td: ['align'] },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    // 頁面標題是唯一的 h1，內文的 # 降為 h2
    transformTags: { h1: 'h2', img: (t, a) => ({ tagName: 'img', attribs: { ...a, alt: a.alt || '', loading: 'lazy' } }) },
    allowedClasses: {},
  });
  return html
    .replace(/<img /g, '<img loading="lazy" ')
    .replace(/<table>/g, '<div class="scroll"><table>')
    .replace(/<\/table>/g, '</table></div>');
}

function loadGuides() {
  return fs.readdirSync('src/guides').filter((f) => f.endsWith('.md')).map((f) => {
    const [, head, body] = read(path.join('src/guides', f)).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    const meta = Object.fromEntries(head.split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
    return { ...meta, slug: f.replace(/\.md$/, ''), html: renderMarkdown(body, false), updated: meta.updated || meta.date, guide: true, index: true };
  }).filter((g) => {
    const at = new Date(`${g.date}T${g.time || '00:00'}:00+08:00`);
    if (Number.isNaN(at.getTime())) throw new Error(`${g.slug} 的 date 或 time 格式不正確`);
    if (at > NOW) console.log(`排定中：${g.date} ${g.time || '00:00'} ${g.title}`);
    return at <= NOW;
  });
}

async function loadArticles(taken) {
  const cfg = read('js/supabase-config.js');
  const url = cfg.match(/SUPABASE_URL = '([^']+)'/)[1];
  const key = cfg.match(/SUPABASE_ANON_KEY = '([^']+)'/)[1];
  const res = await fetch(`${url}/rest/v1/articles?select=*&published=eq.true&order=date.desc`, {
    headers: { apikey: key }, signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`讀取 Supabase 文章失敗：HTTP ${res.status}`);
  return (await res.json()).filter((a) => {
    if (site.sampleArticles.includes(a.slug) && a.created_at === a.updated_at) return false;
    if (!/^[\p{L}\p{N}-]+$/u.test(a.slug) || taken.has(a.slug)) {
      console.warn(`略過文章（網址代稱不合法或重複）：${a.slug}`);
      return false;
    }
    return true;
  }).map((a) => {
    const html = renderMarkdown(a.content_markdown, true);
    const text = plain(html);
    return {
      slug: a.slug, title: a.title, date: a.date, updated: a.updated_at.slice(0, 10), html,
      desc: a.excerpt || text.slice(0, 110), category: CATEGORY[a.category], cat: a.category,
      index: text.length >= MIN_INDEXABLE_CHARS,
    };
  });
}

const guides = loadGuides();
const articles = await loadArticles(new Set(guides.map((g) => g.slug)));
const posts = [...articles, ...guides].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT);
fs.cpSync('assets', `${OUT}/assets`, { recursive: true });
fs.cpSync('admin', `${OUT}/admin`, { recursive: true });
fs.cpSync('js', `${OUT}/js`, { recursive: true });

const exams = loadExams();
const ctx = { site, courses, guides, articles, posts, teachers, exams };
const sitemap = [];

function emit(p) {
  const depth = p.path.split('/').filter(Boolean).length;
  const root = p.absolute ? `${new URL(site.url).pathname.replace(/\/$/, '')}/` : '../'.repeat(depth) || './';
  const file = p.file || path.join(p.path, 'index.html');
  const canonical = `${site.url}/${p.path.split('/').map(encodeURIComponent).join('/')}`;
  const html = layout({ ...p, body: p.body(root), root, canonical }, ctx);
  fs.mkdirSync(path.dirname(path.join(OUT, file)), { recursive: true });
  fs.writeFileSync(path.join(OUT, file), html);
  if (p.index !== false) sitemap.push({ loc: canonical, lastmod: p.updated });
}

emit(pages.home(ctx));
emit(pages.about(ctx));
emit(pages.courseIndex(ctx));
courses.forEach((c) => emit(pages.course(c, ctx)));
emit(pages.branches(ctx));
emit(pages.mingdao(ctx));
emit(pages.juren(ctx));
emit(pages.newsIndex(ctx));
posts.forEach((p) => emit(pages.post(p, ctx)));
if (exams.length) emit(examIndex(ctx));
exams.forEach((e) => emit(exam(e, ctx)));
emit(pages.contact(ctx));
if (teachers.length) emit(pages.teachers(ctx));
emit(pages.notFound(ctx));
emit(pages.liveArticle(ctx));

// 舊網址轉址，保留已經被收錄或分享出去的連結
for (const [from, to] of Object.entries({
  'about.html': 'about/', 'courses.html': 'courses/', 'branches.html': 'branches/', 'news.html': 'news/',
  'teachers.html': teachers.length ? 'teachers/' : 'about/',
  'courses/gifted/index.html': 'courses/private-school-prep/',
  'courses/private-junior-high/index.html': 'courses/private-school-prep/',
})) {
  const rel = '../'.repeat(from.split('/').length - 1) + to;
  fs.mkdirSync(path.dirname(`${OUT}/${from}`), { recursive: true });
  fs.writeFileSync(`${OUT}/${from}`, `<!DOCTYPE html><html lang="zh-Hant-TW"><meta charset="utf-8"><title>頁面已移動</title><link rel="canonical" href="${site.url}/${to}"><meta http-equiv="refresh" content="0; url=${rel}"><a href="${rel}">前往新頁面</a></html>\n`);
}

fs.writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map((u) => `<url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nDisallow:\n\nSitemap: ${site.url}/sitemap.xml\n`);
fs.writeFileSync(`${OUT}/.nojekyll`, '');
console.log(`完成：${sitemap.length} 個可收錄頁面，後台文章 ${articles.length} 篇`);
