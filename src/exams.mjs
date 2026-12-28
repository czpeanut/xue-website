// 段考試題頁：題目資料在 src/exams/*.json，數學式在產生時轉成 MathML，瀏覽器不必載入額外程式
import fs from 'node:fs';
import temml from 'temml';
import { esc } from './layout.mjs';

const SEQ = ['', '第一次', '第二次', '第三次'];
const TERM = ['', '上', '下'];

// Splits a long formula before each top-level "=" so it can wrap on a phone.
const pieces = (t) => {
  const out = [''];
  let depth = 0;
  for (const [i, c] of [...t].entries()) {
    if ('{(['.includes(c)) depth += 1;
    if ('})]'.includes(c)) depth -= 1;
    if (c === '=' && !depth && i && t.length > 24 && !/\\(left|begin)/.test(t)) out.push('');
    out[out.length - 1] += c;
  }
  return out;
};
const tex = (t) => temml.renderToString(t.replaceAll('\\overset{\\frown}', '\\overparen'), { throwOnError: true });

// Punctuation after a formula stays on the same line as the formula.
const math = (s) => {
  const parts = String(s).split(/\$([^$]+)\$/);
  let html = '';
  parts.forEach((t, i) => {
    if (i % 2) {
      const p = pieces(t);
      const mark = (parts[i + 1].match(/^[，。、；：？）]+/) || [''])[0];
      parts[i + 1] = parts[i + 1].slice(mark.length);
      const last = tex(p.pop());
      html += p.map((x) => `${tex(x)}<wbr>`).join('') + (mark ? `<span class="keep">${last}${mark}</span>` : last);
    } else html += esc(t).replace(/_{4,}([，。]?)/g, '<span class="keep"><span class="blank"></span>$1</span>').replace(/\n/g, '<br>');
  });
  return html;
};

export const loadExams = () => (fs.existsSync('src/exams') ? fs.readdirSync('src/exams') : []).filter((f) => f.endsWith('.json')).map((f) => {
  const e = JSON.parse(fs.readFileSync(`src/exams/${f}`, 'utf8'));
  return { ...e, count: e.questions.filter((q) => !q.hold).length, name: `${e.school} ${e.year} 學年度${TERM[e.term]}學期${e.grade}數學${SEQ[e.seq]}段考`, label: `${e.year} ${TERM[e.term]}學期 ${SEQ[e.seq]}段考` };
}).sort((a, b) => b.year - a.year || a.grade.localeCompare(b.grade) || a.term - b.term || a.seq - b.seq);

// Marks a corrected question (q.note says what changed) or a corrected answer (q.fixed).
const FIX = '<span class="fix">(修正)</span>';

// Related papers: same grade first, then the same exam in other years.
const near = (e, x) => 4 * (x.grade === e.grade) + 2 * (x.term === e.term) + (x.seq === e.seq);

export const exam = (e, { exams }) => ({
  path: `exams/${e.slug}/`, h1: `${e.name}試題與解析`, crumb: `${e.grade} ${e.label}`, crumbs: [['段考考古題', 'exams/']], updated: e.date,
  title: `${e.school}段考考題｜${e.year}${TERM[e.term]} ${e.grade}數學${SEQ[e.seq]}・附解析｜粹學文理`,
  desc: `${e.name}考古題，共 ${e.count} 題，附答案與解析。考試範圍：${e.units}。可以直接列印練習。`,
  body: (root) => `
<div class="wrap lead post"><p class="printhead" aria-hidden="true"><b>粹學文理　erudition.tw</b><span>姓名＿＿＿＿＿＿　得分＿＿＿＿</span></p><h1>${esc(e.name)}試題與解析</h1><p>共 ${e.count} 題。範圍是${esc(e.units)}（${esc(e.scope)}）。</p><p class="btns noprint"><button class="btn" type="button" onclick="print()">列印考卷</button><a class="btn ghost" href="#answers">看答案與解析</a></p></div>
<div class="wrap paper">
${e.sections.map((s) => `<section><h2>${esc(s.name)}</h2><ol>${e.questions.filter((q) => q.s === s.n).map((q) => `<li value="${q.n}">${q.hold ? '<p class="hold">這一題正在核對原卷，確認後補上。</p>' : `<div>${q.note ? FIX : ''}${math(q.stem)}</div>`}${q.table ? `<div class="scroll"><table><tbody>${q.table.map((r) => `<tr>${r.map((c) => `<td>${math(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}${q.options ? `<ul class="opts">${q.options.map(([l, c]) => `<li>(${esc(l)}) ${math(c)}</li>`).join('')}</ul>` : ''}${q.figure ? `<img src="${root}assets/exams/${q.figure}" alt="第 ${q.n} 題附圖"${q.wide ? ' class="wide"' : ''} loading="lazy">` : ''}</li>`).join('')}</ol></section>`).join('\n')}
<section class="answers" id="answers"><h2>答案與解析</h2>${e.sections.filter((s) => e.questions.some((q) => q.s === s.n && !q.hold)).map((s) => `<h3>${esc(s.name.replace(/（.*/, ''))}</h3><ol>${e.questions.filter((q) => q.s === s.n && !q.hold).map((q) => `<li value="${q.n}">${q.fixed ? FIX : ''}<strong>${q.answer.map(math).join('、')}</strong><p>${math(q.solution)}</p>${q.note ? `<p>修正處：${math(q.note)}</p>` : ''}</li>`).join('')}</ol>`).join('')}</section>
<p class="source">題目為學校段考試題，由粹學文理重新打字、繪圖，解析由粹學文理撰寫。${e.questions.some((q) => q.fixed) ? '標示(修正)的地方，是題目、附圖或答案有誤，由粹學文理改正。' : ''}發現錯誤歡迎用 LINE 告訴我們。</p>
<div class="noprint"><h2>寫完之後</h2><p>錯超過三分之一的單元，建議先回去看課本例題。需要有人一起看考卷，可以<a href="${root}contact/">聯絡明道校</a>。</p>${exams.length > 1 ? `<h2>其他段考試題</h2><ul>${[...exams.filter((x) => x.slug !== e.slug)].sort((a, b) => near(e, b) - near(e, a)).slice(0, 6).map((x) => `<li><a href="${root}exams/${x.slug}/">${esc(x.name)}</a></li>`).join('')}</ul>` : ''}</div>
</div>`,
});

export const examIndex = ({ exams }) => ({
  path: 'exams/', h1: '明道國中數學段考考古題', crumb: '段考考古題', crumbs: [],
  title: '明道段考考古題｜明道國中數學歷屆試題與解析｜粹學文理',
  desc: '明道國中數學段考考古題，依年級、學年度和考次整理，每題附答案與解析，可以線上看，也可以列印練習。',
  body: (root) => `
<div class="wrap lead"><h1>明道國中數學段考考古題</h1><p>每份都附答案與解析，可以線上看，也可以列印。寫之前先核對今年的範圍。</p></div>
<section class="wrap block tight prose">${['國一', '國二', '國三'].filter((g) => exams.some((e) => e.grade === g)).map((g) => `<h2>${g}</h2><ul>${exams.filter((e) => e.grade === g).map((e) => `<li><a href="${root}exams/${e.slug}/">${esc(e.label)}</a>：${esc(e.units)}</li>`).join('')}</ul>`).join('')}</section>`,
});
