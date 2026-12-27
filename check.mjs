// 檢查產生結果：標題與描述、單一 h1、內部連結、圖片替代文字、結構化資料
import fs from 'node:fs';
import path from 'node:path';

const OUT = '_site';
const BASE = new URL(process.env.SITE_URL || JSON.parse(fs.readFileSync('data/site.json', 'utf8')).url).pathname.replace(/\/$/, '');
const files = fs.readdirSync(OUT, { recursive: true }).filter((f) => f.endsWith('.html') && !f.startsWith('admin'));
const problems = [], notes = [], titles = new Map(), descs = new Map();
const len = (s) => [...s].reduce((n, c) => n + (c.charCodeAt(0) > 255 ? 2 : 1), 0);

for (const f of files) {
  const html = fs.readFileSync(path.join(OUT, f), 'utf8');
  if (html.includes('http-equiv="refresh"')) continue;
  // 後台文章由行政人員撰寫，問題只提醒，不阻擋部署
  const slug = f.match(/^news\/([^/]+)\//)?.[1];
  const staff = slug && !fs.existsSync(`src/guides/${slug}.md`);
  const bad = (m) => (staff ? notes : problems).push(`${f}: ${m}`);
  const noindex = html.includes('content="noindex"');
  const title = html.match(/<title>(.*?)<\/title>/)[1], desc = html.match(/name="description" content="(.*?)"/)[1];
  if (!noindex) {
    if (titles.has(title)) bad(`標題與 ${titles.get(title)} 重複`); titles.set(title, f);
    if (descs.has(desc)) bad(`描述與 ${descs.get(desc)} 重複`); descs.set(desc, f);
    if (len(title) > 70) bad(`標題過長（${len(title)}）：${title}`);
    if (!f.startsWith('news/') && (len(desc) < 80 || len(desc) > 190)) bad(`描述長度 ${len(desc)}`);
    if (!html.includes('rel="canonical"')) bad('缺少 canonical');
  }
  if (slug && /\*\*/.test(html.replace(/<(script|code|pre)\b[\s\S]*?<\/\1>/g, ''))) bad('內文有沒轉成粗體的 **');
  if ((html.match(/<h1[ >]/g) || []).length !== 1) bad('h1 數量不是 1');
  for (const [img] of html.matchAll(/<img [^>]*>/g)) if (!/ alt="[^"]*"/.test(img)) bad(`圖片缺少 alt：${img.slice(0, 80)}`);
  for (const [, json] of html.matchAll(/ld\+json">(.*?)<\/script>/g)) JSON.parse(json);
  const base = f === '404.html' ? OUT : path.join(OUT, path.dirname(f));
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|tel:|mailto:|#)/.test(url)) continue;
    let p = decodeURIComponent(url.split(/[?#]/)[0]);
    if (f === '404.html') p = p.startsWith(`${BASE}/`) ? `./${p.slice(BASE.length + 1)}` : p;
    p = path.join(base, p || '.');
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
    if (!fs.existsSync(p)) bad(`連結失效：${url}`);
  }
}
if (notes.length) console.warn(`提醒：\n${notes.join('\n')}`);
console.log(problems.length ? problems.join('\n') : `檢查通過：${files.length} 個頁面`);
process.exit(problems.length ? 1 : 0);
