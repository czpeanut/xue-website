{
  const f = document.getElementById('ask');
  const said = document.getElementById('said');
  const val = (id) => document.getElementById(id).value.trim();
  const wanted = new URLSearchParams(location.search).get('course');
  for (const o of f.querySelectorAll('#course option')) if (wanted && o.dataset.slug === wanted) o.selected = true;

  const message = () => [
    '您好，我想詢問課程。',
    val('grade') && `年級：${val('grade')}`,
    val('school') && `學校：${val('school')}`,
    `課程：${val('course') || '還不確定'}`,
    val('note') && `想加強：${val('note')}`,
  ].filter(Boolean).join('\n');

  const copy = () => navigator.clipboard.writeText(message()).then(() => true, () => false);

  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    // LINE 的預填訊息網址只支援手機版，電腦改為複製文字
    if (/Android|iPhone|iPad/i.test(navigator.userAgent)) {
      location.href = `https://line.me/R/oaMessage/${encodeURIComponent(f.dataset.line)}/?${encodeURIComponent(message())}`;
      return;
    }
    said.textContent = (await copy())
      ? `訊息已複製。請在電腦版 LINE 搜尋 ${f.dataset.line}，貼上後送出。`
      : `無法自動複製。請在 LINE 搜尋 ${f.dataset.line} 後直接留言。`;
  });
  document.getElementById('copy').addEventListener('click', async () => {
    said.textContent = (await copy()) ? '已複製訊息。' : '無法自動複製，請改用電話或直接在 LINE 留言。';
  });
}
