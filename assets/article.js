// 舊的文章網址：已有獨立頁面就轉過去，否則即時讀取
{
  const box = document.getElementById('live');
  const slug = new URLSearchParams(location.search).get('slug') || '';
  const show = (title, date, html) => {
    box.innerHTML = '<div class="wrap lead post"><h1></h1><p class="meta"></p></div><div class="wrap cols"><article class="prose"></article></div>';
    box.querySelector('h1').textContent = title;
    box.querySelector('.meta').textContent = date;
    box.querySelector('article').innerHTML = html;
    document.title = `${title}｜粹學文理`;
  };
  const missing = () => show('找不到這篇文章', '', '<p>文章可能已經下架。<a href="news/">看其他升學情報</a></p>');
  const page = `news/${encodeURIComponent(slug)}/`;
  (async () => {
    if (!slug) return missing();
    if ((await fetch(page, { method: 'HEAD' })).ok) return location.replace(page);
    const r = await fetch(`${SUPABASE_URL}/rest/v1/articles?select=title,date,content_html&published=eq.true&slug=eq.${encodeURIComponent(slug)}`, { headers: { apikey: SUPABASE_ANON_KEY } });
    const [a] = r.ok ? await r.json() : [];
    if (!a) return missing();
    show(a.title, a.date.replaceAll('-', '.'), DOMPurify.sanitize(a.content_html));
  })().catch(missing);
}
