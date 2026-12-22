// Desenha as cenas. Cada camada tem uma distância z: 1 é a porta para a próxima
// cena, menor que 1 está mais perto de quem olha. Tela de desenho: 1600 x 900.
// Em celular em pé só aparece o miolo, mais ou menos de x=600 a x=1000.
(() => {
  const C = { ameixa: '#3a1244', noite: '#210a2b', rosa: '#e5397b', manga: '#ffb22e', mata: '#0b4a4f', menta: '#a6e6cf', espuma: '#effff8', brasa: '#f4742b', vinho: '#8f1d5c', roxo: '#64307a', lagoa: '#1f8a86' };
  const vezes = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const circ = (x, y, r, cor, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}" ${extra}/>`;
  const anel = (x, y, r, cor, l) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${cor}" stroke-width="${l}"/>`;
  const ret = (x, y, w, h, cor, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${cor}"/>`;

  // Conga: boca no topo (x, y), largura w, altura h
  const conga = (x, y, w, h, corpo, luz, aro, pele) => {
    const a = w / 2, b = a * 1.28, e = a * .24;
    return `<path d="M${x - a} ${y}C${x - b} ${y + h * .3} ${x - b} ${y + h * .5} ${x - a * .68} ${y + h}H${x + a * .68}C${x + b} ${y + h * .5} ${x + b} ${y + h * .3} ${x + a} ${y}Z" fill="${corpo}"/>
      <path d="M${x - a * .62} ${y}C${x - b * .8} ${y + h * .3} ${x - b * .8} ${y + h * .5} ${x - a * .45} ${y + h}H${x - a * .2}C${x - b * .42} ${y + h * .5} ${x - b * .42} ${y + h * .3} ${x - a * .3} ${y}Z" fill="${luz}"/>
      <path d="M${x - a * 1.19} ${y + h * .42}Q${x} ${y + h * .42 + e * 2} ${x + a * 1.19} ${y + h * .42}" fill="none" stroke="${aro}" stroke-width="${w * .05}"/>
      ${[-.8, -.3, .3, .8].map(k => ret(x + a * k - w * .02, y + e * .6, w * .04, h * .2, aro, w * .02)).join('')}
      <ellipse cx="${x}" cy="${y + e * .3}" rx="${a * 1.07}" ry="${e * 1.15}" fill="${aro}"/>
      <ellipse cx="${x}" cy="${y}" rx="${a}" ry="${e}" fill="${pele}"/>`;
  };

  const cone = (x, y, r, aro, papel, miolo) =>
    circ(x, y, r, aro) + `<g class="cone" style="transform-origin:${x}px ${y}px">${circ(x, y, r * .84, papel)}${anel(x, y, r * .62, aro, r * .05)}${circ(x, y, r * .34, miolo)}</g>`;

  // Mar feito de barras, como o desenho de uma gravação
  const barras = (base, alt, passo, larg, cor, fase, onda) => vezes(Math.ceil(2600 / passo), i => {
    const x = -500 + i * passo;
    const h = alt * (.55 + .3 * Math.sin(x / onda + fase) + .15 * Math.sin(x / (onda * .31) + fase * 2));
    return ret(x, base - h, larg, 1500, cor, larg / 2);
  });

  const nota = (x, y, cor) => `<g transform="translate(${x} ${y})" fill="${cor}"><ellipse rx="15" ry="11" transform="rotate(-20)"/><path d="M11-4V-62q4 20 24 26q-8-14-18-16V-4Z"/></g>`;

  const predio = (x, topo, w, cor, aro, papel, miolo, n) => {
    const r = w * .36;
    return ret(x - w / 2, topo, w, 1600, cor, 10) + vezes(n, i => cone(x, topo + w * .5 + i * w * .86, i % 2 ? r * .62 : r, aro, papel, miolo));
  };
  const janelas = (x, base, cols, cor) => vezes(cols, c => vezes(2 + (c * 7 + 3) % 6, l => ret(x + c * 22, base - l * 16, 15, 9, cor, 2)));

  window.CENAS = {
    tambores: {
      porta: [800, 300, 135],
      camadas: [
        [6, vezes(7, i => circ(800, 300, 1150 - i * 140, i % 2 ? '#ff9f2c' : C.manga)) + circ(800, 300, 230, '#ffd06e')],
        [1, circ(800, 300, 150, C.rosa) + vezes(12, i => { const a = i * Math.PI / 6; return circ(800 + 150 * Math.cos(a), 300 + 150 * Math.sin(a), 11, C.vinho); }) + circ(800, 300, 135, C.espuma) + circ(800, 300, 58, '#ffd9e6')],
        [.86, [[-200, 470], [40, 400], [250, 455], [430, 420], [610, 490], [990, 480], [1170, 415], [1360, 450], [1560, 395], [1800, 460]].map(([x, y]) => conga(x, y, 150, 620, C.brasa, '#ff8c42', C.vinho, '#ffd06e')).join('')],
        ['titulo', .7],
        [.52, [[-110, 560], [150, 500], [1450, 505], [1720, 560]].map(([x, y]) => conga(x, y, 250, 760, C.rosa, '#f2659a', C.ameixa, C.espuma)).join('') + [[560, 690], [1040, 685]].map(([x, y]) => conga(x, y, 170, 600, C.rosa, '#f2659a', C.ameixa, C.espuma)).join('')],
        [.36, `<path d="M-700 760Q-100 690 420 745T1180 740T2300 730V2200H-700Z" fill="${C.ameixa}"/>`],
      ],
    },
    cordas: {
      porta: [800, 330, 125],
      camadas: [
        [6, ret(-900, -900, 3400, 2700, C.menta) + circ(1220, 200, 90, C.espuma) + vezes(3, i => `<path d="M-900 ${430 + i * 60}Q-200 ${330 + i * 50} 500 ${420 + i * 60}T2500 ${380 + i * 70}V1800H-900Z" fill="${['#86d6bd', '#5fbfa9', '#3da596'][i]}"/>`)],
        [1, `<path d="M800 40C1010 40 1090 150 1200 130C1420 90 1560 210 1560 400S1400 760 1180 720C1060 700 960 660 800 660S540 700 420 720C200 760 40 590 40 400S180 90 400 130C510 150 590 40 800 40Z" fill="${C.brasa}"/>
             <path d="M800 66C1000 66 1080 176 1205 156C1405 120 1532 230 1532 400S1390 732 1185 694C1060 670 960 634 800 634S540 670 415 694C210 732 68 570 68 400S195 120 395 156C520 176 600 66 800 66Z" fill="${C.manga}"/>
             ${anel(800, 330, 168, C.vinho, 8)}${anel(800, 330, 148, C.rosa, 20)}${circ(800, 330, 128, C.noite)}${ret(1240, 215, 44, 230, C.vinho, 12)}`],
        [.66, `<g class="cordas">${vezes(6, i => `<path data-y="${268 + i * 25}" d="M-900 ${268 + i * 25}H2500" fill="none" stroke="${C.espuma}" stroke-width="${3 + i * .9}"/>`)}</g>`],
        [.6, nota(500, 252, C.noite) + nota(585, 278, C.noite) + nota(1085, 255, C.noite) + nota(1165, 280, C.noite)],
        [.46, `<path d="M-900 480L-60 500L90 560L170 690L330 740L420 1700H-900Z" fill="${C.lagoa}"/><path d="M2500 430L1660 470L1520 560L1440 660L1290 730L1200 1700H2500Z" fill="${C.lagoa}"/>${vezes(5, i => ret(-620 + i * 140, 500, 10, 900, C.menta))}${vezes(5, i => ret(1680 + i * 140, 480, 10, 900, C.menta))}`],
        [.34, `<path d="M-900 570Q-100 560 300 590T900 620T1500 640T2500 600V2200H-900Z" fill="${C.mata}"/>`],
      ],
    },
    mar: {
      porta: [800, 290, 120],
      camadas: [
        [6, ret(-900, -900, 3400, 2700, C.ameixa) + vezes(5, i => circ(800, 290, 640 - i * 100, ['#431750', '#4e1c5c', '#5a2368', '#672b75', '#763583'][i])) + vezes(46, i => circ((i * 397) % 2000 - 200, (i * 211) % 460 - 20, 2 + i % 3, C.espuma))],
        [1, circ(800, 290, 120, C.manga) + vezes(5, i => anel(800, 290, 104 - i * 16, i % 2 ? '#ffd06e' : C.brasa, 3)) + circ(800, 290, 24, C.brasa) + circ(800, 290, 8, C.noite)],
        [.84, `<g class="onda">${barras(660, 190, 26, 17, C.roxo, 0, 150)}</g>`],
        [.7, `<g class="onda">${barras(710, 170, 30, 20, C.vinho, 2, 120)}</g>`],
        [.62, `<g class="barco" style="transform-origin:930px 640px"><g transform="translate(-45 -45)"><path d="M922 610V392q14 66 92 92q-30 34-80 26V610Z" fill="${C.espuma}"/><path d="M914 420Q840 500 830 590H914Z" fill="${C.rosa}"/><path d="M800 604H1060Q1030 690 930 690T800 604Z" fill="${C.manga}"/><path d="M806 624H1052" stroke="${C.vinho}" stroke-width="9"/></g></g>`],
        [.52, `<g class="onda">${barras(720, 160, 36, 25, C.rosa, 4, 160)}</g>`],
        [.36, `<g class="onda">${barras(665, 80, 46, 47, C.noite, 1, 210)}</g>`],
      ],
    },
    cidade: {
      porta: [800, 330, 130],
      camadas: [
        [6, ret(-900, -900, 3400, 2700, C.rosa) + vezes(9, i => `<path d="M800 330L${-1400 + i * 540} -1200h240Z" fill="#f0578e"/>`) + vezes(9, i => `<path d="M800 330L${-1400 + i * 540} 1800h240Z" fill="#f0578e"/>`)],
        [1.7, vezes(22, i => ret(-500 + i * 120, 300 + (i * 83) % 210, 112, 1500, C.vinho, 6)) + vezes(22, i => janelas(-484 + i * 120, 620, 4, '#ff9dbf'))],
        [1, ret(620, 150, 360, 1700, C.ameixa, 18) + circ(800, 330, 148, C.manga) + cone(800, 330, 130, C.noite, C.brasa, C.manga) + cone(715, 560, 58, C.manga, C.noite, C.rosa) + cone(885, 560, 58, C.manga, C.noite, C.rosa) + cone(800, 760, 110, C.manga, C.noite, C.rosa)],
        [.72, predio(420, 300, 230, C.mata, C.menta, C.noite, C.manga, 4) + predio(1190, 250, 250, C.mata, C.menta, C.noite, C.manga, 4) + predio(130, 400, 200, C.lagoa, C.espuma, C.mata, C.manga, 4) + predio(1480, 380, 210, C.lagoa, C.espuma, C.mata, C.manga, 4) + predio(-160, 330, 240, C.mata, C.menta, C.noite, C.manga, 4) + predio(1770, 320, 240, C.mata, C.menta, C.noite, C.manga, 4)],
        [.58, `<path d="M-900 180Q-100 420 420 296T1190 246T2500 120" fill="none" stroke="${C.noite}" stroke-width="7"/>${[[90, 325], [260, 325], [640, 256], [960, 246], [1360, 236]].map(([x, y]) => circ(x, y + 16, 15, C.manga)).join('')}`],
        [.38, `<path d="M-900 620H20V590H170V610H380V580H470V605H700V620H930V642H1130V602H1230V638H1420V606H1580V646H2500V2200H-900Z" fill="${C.noite}"/>`],
      ],
    },
    disco: {
      porta: [800, 330, 130],
      camadas: [
        [6, ret(-900, -900, 3400, 2700, C.mata) + vezes(6, i => circ(800, 330, 1250 - i * 150, i % 2 ? '#0e565b' : C.mata))],
        [1, `<g class="disco" style="transform-origin:800px 330px">${circ(800, 330, 395, C.noite)}${vezes(15, i => anel(800, 330, 378 - i * 15, i % 5 === 4 ? '#120418' : '#4b2459', i % 5 === 4 ? 7 : 2))}<path d="M800 330L640 -31A395 395 0 0 1 760 -63ZM800 330L960 691A395 395 0 0 1 840 723Z" fill="#fff" opacity=".13"/>${circ(800, 330, 140, C.rosa)}${circ(800, 330, 118, C.manga)}<path d="M682 330a118 118 0 0 0 236 0Z" fill="${C.espuma}"/>${vezes(5, i => ret(745, 352 + i * 11, 110 - i * 14, 4, C.ameixa, 2))}<text x="800" y="296" text-anchor="middle" font-family="Chango, sans-serif" font-size="42" fill="${C.ameixa}">Songo</text>${circ(800, 330, 9, C.noite)}</g>`],
        [.8, `<g class="braco" style="transform-origin:1310px 40px">${circ(1310, 40, 74, C.menta)}${circ(1310, 40, 40, C.lagoa)}<path d="M1310 40L1265 420L1100 545" fill="none" stroke="${C.espuma}" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/><path d="M1142 486L1168 520L1088 582L1058 544Z" fill="${C.manga}"/></g>`],
        [.38, `<path d="M-900 600Q0 560 500 630T1300 650T2500 620V2200H-900Z" fill="${C.noite}"/>`],
      ],
    },
  };

  document.querySelectorAll('[data-cena]').forEach(sec => {
    const cena = CENAS[sec.dataset.cena], arte = sec.querySelector('.arte');
    const titulo = sec.querySelector('.titulo');
    cena.el = sec;
    cena.camadas = cena.camadas.map(([a, b]) => {
      const el = document.createElement('div');
      el.className = 'camada';
      if (a === 'titulo') {
        // o título de verdade fica entre as montanhas; o leitor de tela ainda o encontra
        el.append(titulo);
        arte.removeAttribute('aria-hidden');
      } else {
        el.innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${b}</svg>`;
      }
      arte.append(el);
      return { el, z: a === 'titulo' ? b : a };
    });
  });
})();
