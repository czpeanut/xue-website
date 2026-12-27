// 分類切換，並即時補上剛在後台發布或下架的文章
{
  const list = document.getElementById('posts');
  const NAMES = { news: '最新消息', private: '私中升學專欄', study: '學習園地' };
  let cat = '';
  const tabs = [...document.querySelectorAll('.tabs button')];
  const filter = () => {
    let n = 0;
    for (const li of list.children) { li.hidden = !!cat && li.dataset.cat !== cat; n += !li.hidden; }
    document.getElementById('none').hidden = n > 0;
    const used = new Set([...list.children].map((li) => li.dataset.cat));
    tabs.forEach((b) => { b.hidden = !!b.dataset.cat && !used.has(b.dataset.cat); });
  };
  tabs.forEach((b) => b.addEventListener('click', () => {
    cat = b.dataset.cat;
    tabs.forEach((t) => t.setAttribute('aria-pressed', t === b));
    filter();
  }));
  filter();

  const el = (tag, text, cls) => { const n = document.createElement(tag); n.textContent = text; if (cls) n.className = cls; return n; };
  const samples = new Set(list.dataset.samples.split(' '));
  fetch(`${SUPABASE_URL}/rest/v1/articles?select=slug,title,excerpt,date,category,created_at,updated_at&published=eq.true&order=date.asc`, { headers: { apikey: SUPABASE_ANON_KEY } })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
    .then((rows) => {
      rows = rows.filter((r) => !(samples.has(r.slug) && r.created_at === r.updated_at));
      const live = new Set(rows.map((r) => r.slug));
      const have = new Map([...list.children].map((li) => [li.dataset.slug, li]));
      have.forEach((li, slug) => { if (li.dataset.cat !== 'guide' && !live.has(slug)) li.remove(); });
      for (const r of rows) {
        if (have.has(r.slug)) continue;
        const li = document.createElement('li');
        li.dataset.cat = r.category; li.dataset.slug = r.slug;
        const a = document.createElement('a');
        a.href = `../article.html?slug=${encodeURIComponent(r.slug)}`;
        const meta = el('span', NAMES[r.category], 'meta');
        meta.append(el('time', r.date.replaceAll('-', '.')));
        a.append(meta, el('strong', r.title), el('span', r.excerpt || '', 'ex'));
        li.append(a);
        const before = [...list.children].find((x) => x.querySelector('time').textContent <= r.date.replaceAll('-', '.'));
        list.insertBefore(li, before || null);
      }
      filter();
    })
    .catch(() => {}); // 連不上時，預先產生的列表仍可使用
}
