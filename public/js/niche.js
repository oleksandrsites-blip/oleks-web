/* oleks_web — нішеві сторінки: шапка, поява hero, скрол-поява, Telegram з готовим текстом */
(function(){
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const h1 = $('h1'), hdr = $('hdr'), foot = document.querySelector('.foot');
  const NICHE = document.body.dataset.niche || 'детейлінг-студії';

  /* Telegram: готовий текст під кнопку */
  const TG = 'https://t.me/LysOleksandr';
  const TG_TEXT = {
    header: `Привіт, Олександре! Хочу обговорити сайт для ${NICHE}.`,
    hero:   `Привіт! Хочу безкоштовний прототип сайту для ${NICHE}. Наш Instagram: `,
    price:  `Привіт! Хочу дізнатися точну ціну сайту для ${NICHE}. Наш Instagram: `,
    faq:    `Привіт! Маю питання щодо сайту для ${NICHE}: `,
    final:  `Привіт! Хочу сайт для ${NICHE}. Наш Instagram: `,
    footer: `Привіт, Олександре! Хочу обговорити сайт для ${NICHE}.`
  };
  document.querySelectorAll('a[data-tg]').forEach(a => {
    const t = TG_TEXT[a.dataset.tg]; if(t) a.href = TG + '?text=' + encodeURIComponent(t);
  });

  /* шапка: фон після скролу */
  const onScroll = () => hdr.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, {passive:true}); onScroll();

  /* hero: рядки з-під маски → лінія → решта */
  function show(){
    foot.classList.add('on','done'); hdr.classList.add('on');
    document.querySelectorAll('[data-r]').forEach(el => el.classList.add('on'));
  }
  async function intro(){
    h1.getBoundingClientRect();
    h1.classList.add('rise-on');
    await wait(300); foot.classList.add('on');
    await wait(420); show();
    setTimeout(() => h1.classList.remove('rise','rise-on'), 900);
  }
  if(reduce){ h1.classList.remove('rise'); show(); }
  else Promise.race([document.fonts.ready, wait(700)]).then(intro);

  /* процес: етапи по черзі */
  const flow = $('flow');
  if(flow){
    if(reduce) flow.classList.add('in');
    else new IntersectionObserver(([e], o) => { if(e.isIntersecting){ flow.classList.add('in'); o.disconnect(); } }, {threshold:.25}).observe(flow);
  }

  /* FAQ: акордеон */
  document.querySelectorAll('.q-btn').forEach(b => b.addEventListener('click', () => {
    const q = b.parentElement, open = !q.classList.contains('open');
    document.querySelectorAll('.q.open').forEach(o => { o.classList.remove('open'); o.querySelector('.q-btn').setAttribute('aria-expanded','false'); });
    if(open){ q.classList.add('open'); b.setAttribute('aria-expanded','true'); }
  }));

  /* форма → Telegram (/api/lead), з позначкою сторінки */
  const form = $('lead');
  if(form){
    const msg = $('leadMsg'), btn = $('leadBtn');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const name = form.name.value.trim(), phone = form.phone.value.trim(), digits = phone.replace(/\D/g, '');
      const nameOk = /\p{L}{2}/u.test(name), phoneOk = digits.length === 12;
      form.name.classList.toggle('err', !nameOk); form.phone.classList.toggle('err', !phoneOk);
      if(!nameOk || !phoneOk){ msg.className = 'lead-msg bad'; msg.textContent = 'Перевірте ім\'я та номер телефону.'; return; }
      btn.disabled = true; btn.textContent = 'Надсилаю…'; msg.textContent = '';
      try{
        const r = await fetch('/api/lead', {method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({name, phone, via: form.via.value, company: form.company.value, page: location.pathname})});
        if(!r.ok) throw 0;
        form.reset(); msg.className = 'lead-msg ok'; msg.textContent = 'Дякую! Напишу вам протягом дня.';
      }catch(err){
        msg.className = 'lead-msg bad';
        msg.innerHTML = 'Не вдалося надіслати. Напишіть, будь ласка, у <a href="https://t.me/LysOleksandr" target="_blank" rel="noopener">Telegram</a>.';
      }
      btn.disabled = false; btn.textContent = 'Отримати прототип';
    });
    ['name','phone'].forEach(n => form[n].addEventListener('input', () => form[n].classList.remove('err')));
    /* маска: +380 XX XXX XX XX */
    form.phone.addEventListener('input', () => {
      let d = form.phone.value.replace(/\D/g, '');
      if(!d){ form.phone.value = ''; return; }
      if(d.startsWith('380')) {} else if(d.startsWith('80')) d = '3' + d; else if(d.startsWith('0')) d = '38' + d; else d = '380' + d;
      d = d.slice(0, 12);
      form.phone.value = '+' + [d.slice(0,3), d.slice(3,5), d.slice(5,8), d.slice(8,10), d.slice(10,12)].filter(Boolean).join(' ');
    });
  }

  /* відео-відгук: тихо грає в кадрі, по кліку зі звуком */
  const vid = $('review'), nv = $('noteVid');
  if(vid && nv){
    new IntersectionObserver(([e]) => {
      if(e.isIntersecting){ if(vid.paused) vid.play().catch(()=>{}); }
      else if(!vid.muted) vid.pause();
    }, {threshold:.4}).observe(nv);
    nv.addEventListener('click', () => {
      if(vid.muted){ vid.muted = false; vid.loop = false; vid.currentTime = 0; vid.play(); nv.classList.add('playing'); nv.setAttribute('aria-label','Пауза'); }
      else if(vid.paused){ vid.play(); nv.classList.add('playing'); }
      else { vid.pause(); nv.classList.remove('playing'); }
    });
    vid.addEventListener('ended', () => { vid.muted = true; vid.loop = true; vid.play(); nv.classList.remove('playing'); nv.setAttribute('aria-label','Увімкнути відгук зі звуком'); });
  }

  /* скрол-поява карток */
  const sr = document.querySelectorAll('.sr');
  if(reduce || !('IntersectionObserver' in window)) sr.forEach(el => el.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.15, rootMargin:'0px 0px -6% 0px'});
    sr.forEach(el => io.observe(el));
  }
})();
