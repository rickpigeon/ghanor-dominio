/*
 * Visão do domínio: um mapa ilustrado em vetor. O terreno vira o fundo do pergaminho, a corte fica
 * no centro e cada construção ganha um medalhão com o próprio ícone, agrupado por perícia como
 * bairros em volta da sede. O mesmo layout desenha o SVG do app e a página do PDF.
 */
(function (raiz) {
  const G = raiz.GHANOR = raiz.GHANOR || {};

  const W = 1000;
  const H = 700;
  const CX = 500;
  const CY = 335;
  const ORDEM = ['nobreza', 'guerra', 'enganacao', 'religiao', 'misticismo'];
  const COR = { nobreza: '#7a5a12', guerra: '#8b2a1c', enganacao: '#3b4754', religiao: '#2f5a32', misticismo: '#563275', propria: '#5f5547' };
  const NOME_PER = { nobreza: 'Nobreza', guerra: 'Guerra', enganacao: 'Enganação', religiao: 'Religião', misticismo: 'Misticismo', propria: 'Próprias' };
  const TINTA = '#2a241b';
  const PAPEL = '#f4ecd8';
  const ANEIS = [{ rx: 232, ry: 162 }, { rx: 372, ry: 246 }, { rx: 448, ry: 284 }];
  const perimetro = (a) => 2 * Math.PI * Math.sqrt((a.rx * a.rx + a.ry * a.ry) / 2);
  const ESPACO = 118; // distância mínima entre medalhões no anel
  // ícone de reserva, caso falte algum no conjunto
  const CASA = { s: ['M4 11.5 12 5l8 6.5', 'M6 10v9h12v-9', 'M10 19v-5h4v5'] };

  const ico = () => G.icones || {};
  const iconeConstrucao = (c) => (c.id && ico().construcoes && ico().construcoes[c.id]) || (ico().extras && ico().extras.propria) || CASA;

  /** Quebra o nome em até duas linhas curtas. */
  function rotulo(nome, max = 14) {
    const s = String(nome || '');
    if (s.length <= max) return [s];
    const meio = s.length / 2;
    let melhor = -1;
    for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (melhor < 0 || Math.abs(i - meio) < Math.abs(melhor - meio))) melhor = i;
    if (melhor < 0) return [s];
    const a = s.slice(0, melhor);
    let b = s.slice(melhor + 1);
    if (b.length > max + 4) b = b.slice(0, max + 2) + '…';
    return [a, b];
  }

  /** Calcula onde cada coisa fica no mapa (coordenadas 1000 × 700). */
  function montar(f, e) {
    const itens = f.construcoes.map((c, i) => ({ c, i, per: c.personalizada ? 'propria' : c.pericia || 'propria' }));
    const ordem = (p) => { const k = ORDEM.indexOf(p); return k < 0 ? 99 : k; };
    itens.sort((a, b) => ordem(a.per) - ordem(b.per) || a.i - b.i);
    const n = itens.length;
    // quantos anéis: o mínimo em que todos cabem com folga
    let nAneis = 1;
    while (nAneis < ANEIS.length && ANEIS.slice(0, nAneis).reduce((t, a) => t + Math.floor(perimetro(a) / ESPACO), 0) < n) nAneis++;
    const usados = ANEIS.slice(0, nAneis);
    const perTotal = usados.reduce((t, a) => t + perimetro(a), 0);
    const qtd = usados.map((a) => Math.floor((n * perimetro(a)) / perTotal));
    for (let r = usados.length - 1; qtd.reduce((t, q) => t + q, 0) < n; r = (r - 1 + usados.length) % usados.length) qtd[r]++;
    // vagas de cada anel em frações da volta; anéis vizinhos ficam desencontrados
    // (o rótulo pende para baixo, então a distância vertical pesa mais)
    const ponto = (a, t) => { const g = ((-90 + 360 * t) * Math.PI) / 180; return [Math.cos(g) * a.rx, Math.sin(g) * a.ry]; };
    const vagas = [];
    usados.forEach((a, r) => {
      if (!qtd[r]) return;
      let melhor = 0.5, folga = -1;
      for (let o = 0; o < 1; o += 1 / 16) {
        let min = Infinity;
        for (let j = 0; j < qtd[r]; j++) {
          const [x, y] = ponto(a, (j + o) / qtd[r]);
          vagas.forEach((v) => { const [x2, y2] = ponto(usados[v.r], v.t); min = Math.min(min, Math.hypot(x - x2, (y - y2) * 1.5)); });
        }
        if (r === 0) min = -Math.abs(o - 0.5); // anel de dentro: meio passo, nada no topo
        if (min > folga + 0.01) { folga = min; melhor = o; }
      }
      for (let j = 0; j < qtd[r]; j++) vagas.push({ r, t: ((j + melhor) / qtd[r]) % 1 });
    });
    vagas.sort((a, b) => a.t - b.t || a.r - b.r);
    const medalhoes = itens.map((it, k) => {
      const v = vagas[k];
      const anel = usados[v.r];
      const ang = ((-90 + 360 * v.t) * Math.PI) / 180;
      return {
        uid: it.c.uid, nome: it.c.nome, per: it.per, cor: COR[it.per] || COR.propria,
        icone: iconeConstrucao(it.c),
        x: CX + Math.cos(ang) * anel.rx,
        y: CY + Math.sin(ang) * anel.ry,
        problema: it.c.problemas && it.c.problemas.length > 0,
        linhas: rotulo(it.c.nome),
      };
    });
    const tem = (id) => f.construcoes.some((c) => c.id === id);
    const muro = tem('muralha') ? 'muralha' : tem('palicada') ? 'palicada' : null;
    const torres = tem('castelo') ? 'castelo' : tem('forte') ? 'forte' : null;
    const tropas = f.tropas.filter((u) => u.qtd > 0).map((u) => ({
      nome: u.nome, qtd: u.qtd,
      icone: (u.id && ico().unidades && ico().unidades[u.id]) || (ico().extras && ico().extras.fortificacao) || CASA,
    }));
    const pers = ORDEM.concat('propria').filter((p) => itens.some((it) => it.per === p));
    return {
      f, e, medalhoes, muro, torres, tropas, pers,
      estrada: tem('estrada'),
      rio: !!e.terreno.agua,
      mistico: f.mistico,
      elemento: e.terreno.elementoMistico ? (e.terreno.elementoDescricao || 'Elemento místico') : null,
      revolta: !f.mistico && !!e.revolta,
      terreno: f.terreno,
      corte: f.corte,
      titulo: e.identidade.nome || 'Domínio sem nome',
      subtitulo: [`Nível ${f.nivel}`, f.terreno.nome + (e.terreno.agua ? ' com rio' : ''), f.mistico ? 'domínio místico' : 'corte ' + f.corte.nome.toLowerCase()].join(' · '),
    };
  }

  // ---------- SVG ----------
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const caminhos = (icone) => (icone.s || []).map((d) => `<path d="${d}"/>`).join('') + (icone.f || []).map((d) => `<path class="vf" d="${d}"/>`).join('');
  const icSvg = (icone, x, y, tam, cor, extra = '') => `<g transform="translate(${(x - tam / 2).toFixed(1)} ${(y - tam / 2).toFixed(1)}) scale(${(tam / 24).toFixed(4)})" class="vi" style="color:${cor}" ${extra}>${caminhos(icone)}</g>`;

  const RIO = 'M600 700 C660 640 760 660 820 590 S900 470 1000 430';
  const ESTRADAS = ['M412 350 C320 390 180 340 16 372', 'M588 322 C690 290 850 330 984 296', 'M500 404 C520 480 470 560 492 684'];

  function svg(f, e, opcoes) {
    const o = opcoes || {};
    const L = montar(f, e);
    const padrao = (ico().padroes && ico().padroes[L.terreno.id]) || null;
    const out = [];
    out.push(`<svg class="visao" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="visao-t visao-d" xmlns="http://www.w3.org/2000/svg">`);
    out.push(`<title id="visao-t">${esc(L.titulo)}</title><desc id="visao-d">${esc(L.subtitulo)}. ${L.medalhoes.length} construções.</desc>`);
    out.push(`<defs>
      <radialGradient id="v-vinheta" cx="50%" cy="48%" r="68%"><stop offset="55%" stop-color="${PAPEL}"/><stop offset="100%" stop-color="#e3d3ae"/></radialGradient>
      <radialGradient id="v-centro" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fffaf0" stop-opacity=".9"/><stop offset="100%" stop-color="#fffaf0" stop-opacity="0"/></radialGradient>
      ${padrao ? `<pattern id="v-terreno" width="64" height="64" patternUnits="userSpaceOnUse"><g class="vt">${caminhos(padrao)}</g></pattern>` : ''}
    </defs>`);
    out.push(`<rect width="${W}" height="${H}" fill="url(#v-vinheta)"/>`);
    if (padrao) out.push(`<rect width="${W}" height="${H}" fill="url(#v-terreno)" opacity=".55"/>`);
    out.push(`<ellipse cx="${CX}" cy="${CY}" rx="420" ry="300" fill="url(#v-centro)"/>`);
    if (L.rio) out.push(`<path d="${RIO}" class="v-rio-margem"/><path d="${RIO}" class="v-rio"/>`);
    if (L.estrada) ESTRADAS.forEach((d) => out.push(`<path d="${d}" class="v-estrada"/>`));
    // moldura
    out.push(`<rect x="9" y="9" width="${W - 18}" height="${H - 18}" class="v-moldura"/><rect x="17" y="17" width="${W - 34}" height="${H - 34}" class="v-moldura fina"/>`);
    // muralha em volta da sede
    if (L.muro === 'muralha') out.push(`<ellipse cx="${CX}" cy="${CY}" rx="112" ry="92" class="v-muralha"/><ellipse cx="${CX}" cy="${CY}" rx="112" ry="92" class="v-muralha-ameias"/>`);
    else if (L.muro === 'palicada') out.push(`<ellipse cx="${CX}" cy="${CY}" rx="112" ry="92" class="v-palicada"/>`);
    if (L.torres) {
      [0, 90, 180, 270].forEach((g) => {
        const a = (g * Math.PI) / 180;
        const x = CX + Math.cos(a) * 112;
        const y = CY + Math.sin(a) * 92;
        const t = L.torres === 'castelo' ? 13 : 10;
        out.push(`<rect x="${x - t / 2}" y="${y - t / 2}" width="${t}" height="${t}" class="v-torre"/>`);
      });
    }
    // sede (corte)
    const sede = L.mistico ? (ico().construcoes && ico().construcoes['torre-de-estudos']) || (ico().extras && ico().extras.mistico) : ico().cortes && ico().cortes[L.corte.id];
    out.push(`<g class="v-sede" data-acao="visao-sel" data-uid="__corte" role="button" tabindex="0" aria-label="${esc(L.mistico ? 'Sede do domínio místico' : 'Corte ' + L.corte.nome)}">
      <circle cx="${CX}" cy="${CY}" r="56" class="v-sede-disco ${o.sel === '__corte' ? 'sel' : ''}"/>
      ${icSvg(sede || CASA, CX, CY - 2, 66, TINTA)}
      <text x="${CX}" y="${CY + 78}" class="v-sede-rot">${esc(L.mistico ? 'Sede mística' : 'Corte ' + L.corte.nome.toLowerCase())}</text></g>`);
    if (L.revolta) {
      const fogo = (ico().extras && ico().extras.revolta) || CASA;
      out.push(`<g>${icSvg(fogo, CX + 62, CY - 56, 32, '#9c2a16')}<title>Revolta em andamento</title></g>`);
    }
    // medalhões
    L.medalhoes.forEach((m) => {
      const sel = o.sel === m.uid;
      out.push(`<g class="v-med ${sel ? 'sel' : ''} ${m.problema ? 'prob' : ''}" data-acao="visao-sel" data-uid="${esc(m.uid)}" role="button" tabindex="0" aria-label="${esc(m.nome)}${m.problema ? ' (com pendência)' : ''}" style="--c:${m.cor}">
        <circle cx="${m.x.toFixed(1)}" cy="${m.y.toFixed(1)}" r="33" class="v-med-disco"/>
        ${icSvg(m.icone, m.x, m.y, 38, m.cor)}
        ${m.problema ? `<circle cx="${(m.x + 25).toFixed(1)}" cy="${(m.y - 25).toFixed(1)}" r="8" class="v-med-alerta"/>` : ''}
        <text x="${m.x.toFixed(1)}" y="${(m.y + 52).toFixed(1)}" class="v-med-rot">${m.linhas.map((l, k) => `<tspan x="${m.x.toFixed(1)}" dy="${k ? 16 : 0}">${esc(l)}</tspan>`).join('')}</text>
        <title>${esc(m.nome)}</title></g>`);
    });
    if (!L.medalhoes.length) out.push(`<text x="${CX}" y="${CY + 140}" class="v-vazio">Nenhuma construção ainda: a terra espera o primeiro alicerce.</text>`);
    // cartela do título
    const tw = Math.max(250, Math.min(420, 22 + L.titulo.length * 15));
    out.push(`<g class="v-cartela"><rect x="30" y="30" width="${tw}" height="68" rx="3"/><text x="46" y="62" class="v-titulo">${esc(L.titulo)}</text><text x="46" y="85" class="v-subtitulo">${esc(L.subtitulo)}</text></g>`);
    // elemento místico
    if (L.elemento) {
      const m = (ico().extras && ico().extras.mistico) || CASA;
      out.push(`<g>${icSvg(m, 930, 66, 40, COR.misticismo)}<text x="930" y="108" class="v-nota" text-anchor="middle">${esc(L.elemento.length > 26 ? L.elemento.slice(0, 25) + '…' : L.elemento)}</text></g>`);
    }
    // rosa dos ventos
    out.push(`<g class="v-rosa" transform="translate(928 622)"><circle r="30"/><path d="M0-40 6-6 0 0-6-6Z" class="cheio"/><path d="M0 40 6 6 0 0-6 6Z"/><path d="M-40 0-6-6 0 0-6 6Z"/><path d="M40 0 6-6 0 0 6 6Z"/><text y="-46" text-anchor="middle">N</text></g>`);
    // guarnição
    if (L.tropas.length) {
      out.push(`<g class="v-tropas"><text x="34" y="636" class="v-nota forte">Guarnição</text>`);
      let x = 34;
      L.tropas.slice(0, 7).forEach((u) => {
        out.push(`<g>${icSvg(u.icone, x + 14, 660, 26, TINTA)}<text x="${x + 31}" y="667" class="v-nota">×${u.qtd}</text><title>${esc(u.nome)}: ${u.qtd}</title></g>`);
        x += 62;
      });
      out.push('</g>');
    }
    out.push('</svg>');
    return out.join('');
  }

  /** Legenda das perícias usadas, em HTML (fica fora do SVG para ser lida e quebrar linha). */
  function legenda(f, e) {
    const L = montar(f, e);
    return L.pers.map((p) => `<span class="v-leg" style="--c:${COR[p]}"><i></i>${NOME_PER[p]}</span>`).join('');
  }

  // ---------- PDF ----------
  function hexRgb(rgb, hex) {
    const n = parseInt(hex.slice(1), 16);
    return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  }

  /**
   * Desenha o mapa numa página do pdf-lib.
   * ctx: { rgb, helv, helvB, serifB, limpar, x, topo, largura, alturaPagina }
   */
  function pdf(pagina, f, e, ctx) {
    const { rgb, helv, helvB, serifB, limpar } = ctx;
    const L = montar(f, e);
    const s = ctx.largura / W;
    const X = (mx) => ctx.x + mx * s;
    const Y = (my) => ctx.alturaPagina - ctx.topo - my * s;
    const tinta = hexRgb(rgb, TINTA);
    const ouro = hexRgb(rgb, '#b08a3e');
    const papel = hexRgb(rgb, PAPEL);
    const caminho = (d, mx, my, escala, opc) => pagina.drawSvgPath(d, { x: X(mx), y: Y(my), scale: escala * s, ...opc });
    const icone = (ic, mx, my, tam, cor) => {
      const esc0 = tam / 24;
      (ic.s || []).forEach((d) => caminho(d, mx - tam / 2, my - tam / 2, esc0, { borderColor: cor, borderWidth: 1.5, borderLineCap: 1 }));
      (ic.f || []).forEach((d) => caminho(d, mx - tam / 2, my - tam / 2, esc0, { color: cor, borderWidth: 0 }));
    };
    const textoC = (t, mx, my, tam, fonte, cor, fundo) => {
      const tt = limpar(t);
      const w = fonte.widthOfTextAtSize(tt, tam * s);
      if (fundo) pagina.drawRectangle({ x: X(mx) - w / 2 - 2.5 * s, y: Y(my) - 0.28 * tam * s, width: w + 5 * s, height: 1.12 * tam * s, color: fundo, opacity: 0.88 });
      pagina.drawText(tt, { x: X(mx) - w / 2, y: Y(my), size: tam * s, font: fonte, color: cor });
    };

    pagina.drawRectangle({ x: X(0), y: Y(H), width: W * s, height: H * s, color: papel });
    const padrao = ico().padroes && ico().padroes[L.terreno.id];
    if (padrao) {
      const cor = hexRgb(rgb, '#cdb98c');
      const ox = (W - Math.floor((W - 24) / 64) * 64) / 2, oy = (H - Math.floor((H - 24) / 64) * 64) / 2;
      for (let ty = oy; ty + 64 <= H - oy + 0.5; ty += 64) {
        for (let tx = ox; tx + 64 <= W - ox + 0.5; tx += 64) {
          (padrao.s || []).forEach((d) => caminho(d, tx, ty, 1, { borderColor: cor, borderWidth: 1.1 }));
          (padrao.f || []).forEach((d) => caminho(d, tx, ty, 1, { color: cor, borderWidth: 0 }));
        }
      }
    }
    if (L.rio) {
      caminho(RIO, 0, 0, 1, { borderColor: hexRgb(rgb, '#6f8c9c'), borderWidth: 30 });
      caminho(RIO, 0, 0, 1, { borderColor: hexRgb(rgb, '#a9c0c9'), borderWidth: 22 });
    }
    if (L.estrada) ESTRADAS.forEach((d) => caminho(d, 0, 0, 1, { borderColor: hexRgb(rgb, '#a08a62'), borderWidth: 4, borderDashArray: [10, 7] }));
    pagina.drawRectangle({ x: X(9), y: Y(H - 9), width: (W - 18) * s, height: (H - 18) * s, borderColor: ouro, borderWidth: 2.2 * s });
    pagina.drawRectangle({ x: X(17), y: Y(H - 17), width: (W - 34) * s, height: (H - 34) * s, borderColor: ouro, borderWidth: 0.8 * s });
    if (L.muro) pagina.drawEllipse({ x: X(CX), y: Y(CY), xScale: 112 * s, yScale: 92 * s, borderColor: hexRgb(rgb, L.muro === 'muralha' ? '#7d715d' : '#8a6a3c'), borderWidth: (L.muro === 'muralha' ? 7 : 5) * s, borderDashArray: L.muro === 'palicada' ? [3 * s, 3 * s] : undefined });
    if (L.torres) {
      [0, 90, 180, 270].forEach((g) => {
        const a = (g * Math.PI) / 180;
        const t = L.torres === 'castelo' ? 13 : 10;
        pagina.drawRectangle({ x: X(CX + Math.cos(a) * 112 - t / 2), y: Y(CY + Math.sin(a) * 92 + t / 2), width: t * s, height: t * s, color: hexRgb(rgb, '#e9dfc8'), borderColor: hexRgb(rgb, '#7d715d'), borderWidth: 1.4 * s });
      });
    }
    // sede
    const sede = L.mistico ? (ico().construcoes && ico().construcoes['torre-de-estudos']) || (ico().extras && ico().extras.mistico) : ico().cortes && ico().cortes[L.corte.id];
    pagina.drawCircle({ x: X(CX), y: Y(CY), size: 56 * s, color: hexRgb(rgb, '#fffaf0'), borderColor: tinta, borderWidth: 2 * s });
    icone(sede || CASA, CX, CY - 2, 66, tinta);
    textoC(L.mistico ? 'Sede mística' : 'Corte ' + L.corte.nome.toLowerCase(), CX, CY + 80, 15, helvB, tinta, papel);
    if (L.revolta && ico().extras && ico().extras.revolta) icone(ico().extras.revolta, CX + 62, CY - 56, 32, hexRgb(rgb, '#9c2a16'));
    // medalhões
    L.medalhoes.forEach((m) => {
      const cor = hexRgb(rgb, m.cor);
      pagina.drawCircle({ x: X(m.x), y: Y(m.y), size: 33 * s, color: hexRgb(rgb, '#fffcf5'), borderColor: cor, borderWidth: 2 * s });
      icone(m.icone, m.x, m.y, 38, cor);
      if (m.problema) pagina.drawCircle({ x: X(m.x + 25), y: Y(m.y - 25), size: 8 * s, color: hexRgb(rgb, '#b8361f') });
      m.linhas.forEach((l, k) => textoC(l, m.x, m.y + 54 + k * 16, 14, helv, tinta, papel));
    });
    if (!L.medalhoes.length) textoC('Nenhuma construção ainda.', CX, CY + 140, 15, helv, hexRgb(rgb, '#6e6455'));
    // cartela
    const tw = Math.max(250, Math.min(420, 22 + L.titulo.length * 15));
    pagina.drawRectangle({ x: X(30), y: Y(98), width: tw * s, height: 68 * s, color: hexRgb(rgb, '#fffcf5'), borderColor: ouro, borderWidth: 1.2 * s, opacity: 0.94 });
    pagina.drawText(limpar(L.titulo), { x: X(46), y: Y(68), size: 22 * s, font: serifB, color: tinta, maxWidth: (tw - 30) * s });
    pagina.drawText(limpar(L.subtitulo), { x: X(46), y: Y(88), size: 12 * s, font: helv, color: hexRgb(rgb, '#554c3f') });
    if (L.elemento && ico().extras && ico().extras.mistico) {
      icone(ico().extras.mistico, 930, 66, 40, hexRgb(rgb, COR.misticismo));
      textoC(L.elemento.length > 26 ? L.elemento.slice(0, 25) + '...' : L.elemento, 930, 112, 11, helv, tinta);
    }
    // rosa dos ventos
    pagina.drawCircle({ x: X(928), y: Y(622), size: 30 * s, borderColor: ouro, borderWidth: 1 * s });
    caminho('M0-40 6-6 0 0-6-6Z', 928, 622, 1, { color: tinta, borderWidth: 0 });
    ['M0 40 6 6 0 0-6 6Z', 'M-40 0-6-6 0 0-6 6Z', 'M40 0 6-6 0 0 6 6Z'].forEach((d) => caminho(d, 928, 622, 1, { borderColor: tinta, borderWidth: 1 }));
    textoC('N', 928, 572, 13, serifB, tinta);
    // guarnição
    if (L.tropas.length) {
      pagina.drawText('Guarnição', { x: X(34), y: Y(636), size: 13 * s, font: helvB, color: tinta });
      let x = 34;
      L.tropas.slice(0, 7).forEach((u) => {
        icone(u.icone, x + 14, 660, 26, tinta);
        pagina.drawText(limpar('×' + u.qtd), { x: X(x + 31), y: Y(667), size: 13 * s, font: helv, color: tinta });
        x += 62;
      });
    }
    // legenda
    let lx = 0;
    const ly = H + 26;
    L.pers.forEach((p) => {
      pagina.drawCircle({ x: X(lx + 8), y: Y(ly - 5), size: 6 * s, color: hexRgb(rgb, COR[p]) });
      pagina.drawText(limpar(NOME_PER[p]), { x: X(lx + 20), y: Y(ly), size: 13 * s, font: helv, color: tinta });
      lx += 30 + helv.widthOfTextAtSize(limpar(NOME_PER[p]), 13);
    });
    return (H + 40) * s;
  }

  G.visao = { montar, svg, legenda, pdf, COR, NOME_PER };
})(typeof window !== 'undefined' ? window : globalThis);
