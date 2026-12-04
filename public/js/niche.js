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
    final:  `Привіт! Хочу сайт для ${NICHE}. Коротко про нас: `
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

  /* скрол-поява карток */
  const sr = document.querySelectorAll('.sr');
  if(reduce || !('IntersectionObserver' in window)) sr.forEach(el => el.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.15, rootMargin:'0px 0px -6% 0px'});
    sr.forEach(el => io.observe(el));
  }
})();
