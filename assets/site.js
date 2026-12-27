{
  const btn = document.querySelector('.menu');
  const nav = document.getElementById('nav');
  btn.addEventListener('click', () => btn.setAttribute('aria-expanded', nav.classList.toggle('open')));

  // 一律以台灣日期計算倒數
  const today = Date.parse(new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' }));
  for (const li of document.querySelectorAll('.board li')) {
    const days = Math.round((Date.parse(li.dataset.start) - today) / 864e5);
    const out = li.querySelector('.left');
    if (days > 0) out.innerHTML = `${days}<small>天</small>`;
    else out.innerHTML = `<small>${today <= Date.parse(li.dataset.end) ? '考試進行中' : '已結束'}</small>`;
  }
}
