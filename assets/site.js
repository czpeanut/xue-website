{
  const btn = document.querySelector('.menu');
  const nav = document.getElementById('nav');
  btn.addEventListener('click', () => btn.setAttribute('aria-expanded', nav.classList.toggle('open')));

  // 一律以台灣日期計算倒數
  const today = Date.parse(new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' }));
  const counters = [];
  for (const li of document.querySelectorAll('.board li')) {
    const days = Math.round((Date.parse(li.dataset.start) - today) / 864e5);
    const out = li.querySelector('.left');
    if (days > 0) {
      out.innerHTML = `<span>${days}</span><small>天</small>`;
      if (!counters.length) out.insertAdjacentHTML('beforeend', '<svg class="ring" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M60 3C24 0 3 6 3 25S14 47 50 47.5 97 45 97 25 86 4 38 6"/></svg>');
      counters.push([out.firstChild, days]);
    } else out.innerHTML = `<small>${today <= Date.parse(li.dataset.end) ? '考試進行中' : '已結束'}</small>`;
  }

  // 從較大的天數倒數到今天；位數固定，版面不會跳動
  const count = ([el, days], i) => {
    const from = Math.min(days + 60, 10 ** String(days).length - 1);
    let t0;
    const step = (t) => {
      t0 ??= t + 450 + i * 300;
      const k = Math.min(1, Math.max(0, (t - t0) / 1300));
      el.textContent = Math.round(from + (days - from) * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const io = new IntersectionObserver((entries) => {
      let i = 0;
      for (const e of entries) {
        // 快速捲過的元素直接顯示，不補播
        if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
        io.unobserve(e.target);
        const el = e.target;
        if (e.isIntersecting) {
          el.style.setProperty('--i', i++);
          el.classList.add('go');
          if (el.matches('.board')) counters.forEach(count);
          setTimeout(() => el.classList.remove('go'), el.matches('.board') ? 3200 : 1100 + i * 80);
        }
        el.classList.remove('wait');
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    const targets = '.path li, .posts li, .faq details, .board, .block > h2, .block > .head, .space > div, .shots figure, .branch > div, .cta .wrap > *, .reach a';
    for (const el of document.querySelectorAll(targets)) {
      if (el.getBoundingClientRect().top < innerHeight) continue;
      el.classList.add('wait');
      io.observe(el);
    }
    // 用鍵盤移動到尚未進場的內容時立即顯示
    addEventListener('focusin', (e) => e.target.closest('.wait')?.classList.remove('wait'));
  }
}
