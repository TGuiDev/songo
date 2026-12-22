// Transforma a rolagem em um passeio de câmera pelas cenas.
(() => {
  const raiz = document.documentElement;
  const viagem = document.getElementById('viagem'), palco = viagem.querySelector('.palco');
  const cenas = [...viagem.querySelectorAll('.cena')].map(el => {
    const c = CENAS[el.dataset.cena];
    c.texto = el.querySelector('.texto');
    c.cordas = [...el.querySelectorAll('.cordas path')];
    c.ondas = [...el.querySelectorAll('.onda')];
    c.cones = [...el.querySelectorAll('.cone')];
    c.barco = el.querySelector('.barco');
    c.disco = el.querySelector('.disco');
    c.braco = el.querySelector('.braco');
    return c;
  });
  const TELAS = 1.7;            // telas de rolagem por cena
  const FIM = cenas.length - 1 + .6;
  const menos = matchMedia('(prefers-reduced-motion: reduce)');
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = v => (v = lim(v)) * v * (3 - 2 * v);

  let W, H, ligado = false, T = 0, vel = 0, antes = 0, quadro = 0;
  let mx = 0, my = 0, ax = 0, ay = 0;

  const medir = () => {
    W = palco.clientWidth; H = palco.clientHeight;
    if (ligado) viagem.style.height = `${(FIM * TELAS + 1) * H}px`;
  };
  const alvo = () => lim((scrollY - viagem.offsetTop) / (TELAS * H), 0, FIM);

  function porta(c) {
    const k = Math.max(W / 1600, H / 900), [x, y, r] = c.porta;
    return { x: W / 2 + (x - 800) * k, y: H / 2 + (y - 450) * k, r: r * k };
  }

  function desenhar(t) {
    const atual = Math.min(cenas.length - 1, Math.floor(T));
    cenas.forEach((c, i) => {
      const p = T - i, ultima = i === cenas.length - 1;
      const visivel = i === atual || (i === atual + 1 && p > -.6);
      c.el.classList.toggle('fora', !visivel);
      if (!visivel) return;

      const o = porta(c);
      const canto = Math.hypot(Math.max(o.x, W - o.x), Math.max(o.y, H - o.y));
      const ir = ultima ? 0 : lim((p - .35) / .65);
      const zoom = p < 0 ? 1 / (1 - p * .35)
        : (1 + .09 * lim(p / .35)) * Math.pow(canto * 1.04 / o.r / 1.09, ir * ir * .4 + ir * .6);
      const camera = 1 - 1 / zoom;

      for (const { el, z } of c.camadas) {
        const falta = z - camera;
        const s = falta > .02 ? z / falta : 50;
        const some = z < 1 ? 1 - lim((s - 2.2) / 2) : 1;
        el.style.opacity = some;
        el.style.visibility = some ? '' : 'hidden';
        if (!some) continue;
        el.style.transformOrigin = `${o.x}px ${o.y}px`;
        el.style.transform = `translate(${-ax * 9 / z}px,${-ay * 5 / z}px) scale(${s})`;
      }

      // a porta desta cena recorta a próxima
      if (!ultima) {
        const abre = suave((p - .4) / .22), prox = cenas[i + 1].el;
        const dx = -ax * 9, dy = -ay * 5;
        prox.style.clipPath = `circle(${o.r * zoom * abre}px at ${o.x + dx}px ${o.y + dy}px)`;
      }
      if (i === atual) c.el.style.clipPath = 'none';

      const entra = i ? suave((p + .16) / .16) : 1, sai = ultima ? 0 : suave((p - .32) / .16);
      c.texto.style.opacity = entra * (1 - sai);
      c.texto.style.transform = `translateY(${(1 - entra) * 40 - sai * 40}px)`;

      animar(c, t, p);
    });
    marcar(Math.min(cenas.length - 1, Math.floor(T + .4)));
  }

  function animar(c, t, p) {
    c.cordas.forEach((el, i) => {
      const y = +el.dataset.y, a = (2.5 + lim(Math.abs(vel) * 9, 0, 13)) * Math.sin(t * (17 + i * 2.3) + i);
      let d = `M-900 ${y}`;
      for (let k = 0; k < 6; k++) d += `Q${-900 + 567 * (k + .5)} ${y + (k % 2 ? -a : a) * 2} ${-900 + 567 * (k + 1)} ${y}`;
      el.setAttribute('d', d);
    });
    c.ondas.forEach((el, i) => { el.style.transform = `translate(${Math.sin(t * .5 + i) * 26 - p * 60 * (i + 1)}px,${Math.sin(t * .9 + i * 1.4) * 9}px)`; });
    if (c.barco) c.barco.style.transform = `translate(${p * 90}px,${Math.sin(t * 1.1) * 11}px) rotate(${Math.sin(t * .9) * 4}deg)`;
    const batida = Math.exp(-((t * 1.75) % 1) * 5);
    c.cones.forEach((el, i) => { el.style.transform = `scale(${1 + batida * (i % 2 ? .05 : .09)})`; });
    if (c.disco) c.disco.style.transform = `rotate(${t * 40 + p * 260}deg)`;
    if (c.braco) c.braco.style.transform = `rotate(${lim(p + .2) * 9 - 3}deg)`;
  }

  function passo(ms) {
    const t = ms / 1000, dt = Math.min(.05, t - antes); antes = t;
    const k = 1 - Math.exp(-dt * 9), novo = T + (alvo() - T) * k;
    vel += ((novo - T) / Math.max(dt, .001) - vel) * k;
    T = novo;
    ax += (mx - ax) * k; ay += (my - ay) * k;
    if (viagem.getBoundingClientRect().bottom > 0) desenhar(t);
    quadro = requestAnimationFrame(passo);
  }

  function limpar() {
    cancelAnimationFrame(quadro);
    viagem.style.height = '';
    viagem.querySelectorAll('.cena, .camada, .texto, .onda, .cone, .barco, .disco, .braco').forEach(el => {
      for (const prop of ['transform', 'opacity', 'visibility', 'clip-path']) el.style.removeProperty(prop);
      el.classList.remove('fora');
    });
  }

  function escolher() {
    ligado = !menos.matches;
    raiz.classList.toggle('movimento', ligado);
    limpar(); medir();
    if (ligado) { T = alvo(); quadro = requestAnimationFrame(passo); }
  }

  // Menu
  const menu = document.getElementById('cenas'), botao = document.querySelector('.abre-menu');
  const links = [...menu.querySelectorAll('a')];
  const abrir = v => { menu.classList.toggle('aberto', v); botao.setAttribute('aria-expanded', v); };
  function marcar(i) {
    const toque = document.getElementById('toque').getBoundingClientRect().top < H / 2;
    const id = toque ? 'toque' : cenas[i].el.id;
    links.forEach(a => a.hash === `#${id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }
  function irPara(hash, comportamento) {
    const i = cenas.findIndex(c => `#${c.el.id}` === hash);
    if (!ligado || i < 0) return false;
    scrollTo({ top: viagem.offsetTop + i * TELAS * H + 1, behavior: comportamento });
    return true;
  }
  botao.addEventListener('click', () => abrir(botao.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { abrir(false); botao.focus(); } });
  document.addEventListener('click', e => {
    if (!e.target.closest('.topo')) abrir(false);
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    abrir(false);
    if (irPara(a.hash, 'smooth')) { e.preventDefault(); history.replaceState(null, '', a.hash); }
  });

  addEventListener('scroll', () => {
    if (!ligado || viagem.getBoundingClientRect().bottom < H) {
      const i = cenas.findLastIndex(c => c.el.getBoundingClientRect().top < H / 2);
      marcar(ligado ? cenas.length - 1 : Math.max(0, i));
    }
  }, { passive: true });
  addEventListener('resize', medir);
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }
  }, { passive: true });
  menos.addEventListener('change', escolher);

  escolher();
  marcar(0);
  if (location.hash && irPara(location.hash, 'instant')) T = alvo();
})();
