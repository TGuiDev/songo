// Quatro sons sintetizados na hora, sem arquivos de áudio.
(() => {
  const botoes = Object.fromEntries([...document.querySelectorAll('.pele')].map(b => [b.dataset.som, b]));
  const levada = document.querySelector('.levada'), aviso = document.querySelector('.aviso');
  let ctx, saida, ruido;

  function ligar() {
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) { aviso.textContent = 'Este navegador não toca sons. Tente abrir em outro.'; return false; }
      ctx = new Audio();
      saida = ctx.createDynamicsCompressor();
      saida.connect(ctx.destination);
      ruido = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate);
      const d = ruido.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume();
    return true;
  }
  function volume(q, v, dur) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(v, q);
    g.gain.exponentialRampToValueAtTime(.001, q + dur);
    g.connect(saida);
    return g;
  }
  function tom(q, de, ate, dur, v, tipo = 'sine') {
    const o = ctx.createOscillator();
    o.type = tipo;
    o.frequency.setValueAtTime(de, q);
    o.frequency.exponentialRampToValueAtTime(ate, q + dur * .4);
    o.connect(volume(q, v, dur));
    o.start(q); o.stop(q + dur);
  }
  function estalo(q, freq, dur, v) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = freq;
    s.connect(f); f.connect(volume(q, v, dur));
    s.start(q); s.stop(q + dur);
  }
  const sons = {
    grave: q => { tom(q, 130, 62, .55, .9); estalo(q, 300, .04, .4); },
    aberto: q => { tom(q, 250, 208, .38, .6); tom(q, 420, 350, .14, .15); estalo(q, 900, .03, .4); },
    tapa: q => { tom(q, 370, 310, .1, .35); estalo(q, 2100, .1, .9); },
    sino: q => { tom(q, 562, 560, .22, .12, 'square'); tom(q, 845, 842, .16, .1, 'square'); },
  };
  function mostrar(nome) {
    const b = botoes[nome];
    b.classList.add('batida');
    setTimeout(() => b.classList.remove('batida'), 90);
  }
  function bater(nome) { if (ligar()) { sons[nome](ctx.currentTime); mostrar(nome); } }

  for (const [nome, b] of Object.entries(botoes)) {
    b.addEventListener('pointerdown', e => { if (e.button === 0) bater(nome); });
    b.addEventListener('click', e => { if (e.detail === 0) bater(nome); }); // teclado e leitor de tela
  }
  const teclas = { a: 'grave', s: 'aberto', d: 'tapa', f: 'sino' };
  addEventListener('keydown', e => {
    const nome = teclas[e.key.toLowerCase()];
    if (nome && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) bater(nome);
  });

  // Levada de 16 tempos; x toca, ponto é pausa
  const frase = { sino: 'x...x...x...x...', tapa: '..x.......x.....', aberto: '......xx......xx', grave: '...x..x....x..x.' };
  let relogio = 0, tempo = 0, proximo = 0;
  function agendar() {
    while (proximo < ctx.currentTime + .15) {
      for (const [nome, f] of Object.entries(frase)) if (f[tempo] === 'x') {
        sons[nome](proximo);
        setTimeout(() => relogio && mostrar(nome), Math.max(0, (proximo - ctx.currentTime) * 1000));
      }
      proximo += 60 / 98 / 4;
      tempo = (tempo + 1) % 16;
    }
  }
  function parar() { clearInterval(relogio); relogio = 0; levada.textContent = 'Tocar a levada'; }
  levada.addEventListener('click', () => {
    if (relogio) return parar();
    if (!ligar()) return;
    tempo = 0; proximo = ctx.currentTime + .08;
    relogio = setInterval(agendar, 40);
    levada.textContent = 'Parar a levada';
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && relogio) parar(); });
})();
