/*
 * Exporta a Ficha de Domínio em PDF editável (pdf-lib). A página 1 segue os campos da ficha
 * oficial (LB p. 335), redesenhada, com o Tesouro que a oficial não tem. As páginas seguintes
 * são anexos opcionais: identidade, resumo calculado, ações, texto das construções, regras
 * rápidas e histórico de turnos.
 */
(function (raiz) {
  const G = raiz.GHANOR;

  const dec = (n) => String(Math.round((Number(n) || 0) * 100) / 100).replace('.', ',').replace('-', '–');
  const semMarkdown = (s) => String(s || '')
    .replace(/\[([^\]]+)\]\(#[^)]*\)/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1')
    .replace(/^- /gm, '• ').replace(/^> ?/gm, '').replace(/\\$/gm, '');

  /** Troca caracteres que a Helvetica padrão (WinAnsi) não tem. */
  function saneador(fonte) {
    const cache = new Map();
    const TROCAS = { '−': '-', '≥': '>=', '≤': '<=', '→': '->', '↔': '<->', '↳': '>', '✓': 'v', '★': '*', '×': 'x', '²': '2', ' ': ' ', ' ': ' ', ' ': ' ', '◇': '' };
    return (s) => {
      let out = '';
      for (const ch of String(s == null ? '' : s)) {
        if (cache.has(ch)) { out += cache.get(ch); continue; }
        let r = TROCAS[ch];
        if (r === undefined) {
          try { fonte.encodeText(ch); r = ch; } catch (e) { r = ch.normalize('NFD').replace(/[̀-ͯ]/g, ''); try { fonte.encodeText(r); } catch (e2) { r = '?'; } }
        }
        cache.set(ch, r);
        out += r;
      }
      return out;
    };
  }

  function quebrar(texto, fonte, tamanho, largura) {
    const linhas = [];
    for (const par of String(texto).split('\n')) {
      const palavras = par.split(/\s+/).filter(Boolean);
      let atual = '';
      for (const p of palavras) {
        const teste = atual ? atual + ' ' + p : p;
        if (fonte.widthOfTextAtSize(teste, tamanho) <= largura) atual = teste;
        else {
          if (atual) linhas.push(atual);
          atual = p;
          while (fonte.widthOfTextAtSize(atual, tamanho) > largura && atual.length > 1) {
            let k = atual.length - 1;
            while (k > 1 && fonte.widthOfTextAtSize(atual.slice(0, k), tamanho) > largura) k--;
            linhas.push(atual.slice(0, k));
            atual = atual.slice(k);
          }
        }
      }
      linhas.push(atual);
    }
    return linhas;
  }

  async function gerarPDF(f, e, opcoes) {
    const op = { visao: true, identidade: true, resumo: true, acoes: true, construcoes: true, regras: false, historico: true, ...(opcoes || {}) };
    const { PDFDocument, StandardFonts, rgb, degrees } = raiz.PDFLib;
    const R = G.regras;
    const M = G.mecanica;
    const T = G.textos;
    const pdf = await PDFDocument.create();
    pdf.setTitle('Ficha de Domínio — ' + (e.identidade.nome || 'sem nome'));
    pdf.setSubject('A Lenda de Ghanor RPG — Ficha de Domínio');
    pdf.setCreator('Ghanor Domínios');
    const helv = await pdf.embedFont(StandardFonts.Helvetica);
    const helvB = await pdf.embedFont(StandardFonts.HelveticaBold);
    const helvI = await pdf.embedFont(StandardFonts.HelveticaOblique);
    const serifB = await pdf.embedFont(StandardFonts.TimesRomanBold);
    const limpar = saneador(helv);
    const form = pdf.getForm();

    const OURO = rgb(0.69, 0.54, 0.24);
    const OURO_CLARO = rgb(0.96, 0.92, 0.82);
    const TINTA = rgb(0.13, 0.12, 0.09);
    const CINZA = rgb(0.38, 0.35, 0.3);
    const W = 595.28, H = 841.89, MX = 34;

    // ---------- página 1: a ficha ----------
    const pg = pdf.addPage([W, H]);
    const y = (top) => H - top;
    const texto = (s, x, top, { fonte = helv, tam = 9, cor = TINTA, pagina = pg } = {}) => pagina.drawText(limpar(s), { x, y: y(top), size: tam, font: fonte, color: cor });
    const linha = (x1, x2, top, { cor = OURO, esp = 0.8, pagina = pg } = {}) => pagina.drawLine({ start: { x: x1, y: y(top) }, end: { x: x2, y: y(top) }, thickness: esp, color: cor });
    const caixa = (x, top, w, h, { cor = OURO, esp = 1.4, fundo, pagina = pg } = {}) => pagina.drawRectangle({ x, y: y(top + h), width: w, height: h, borderColor: cor, borderWidth: esp, color: fundo });
    const faixa = (rotulo, x, top, w, tam = 12) => {
      pg.drawRectangle({ x, y: y(top + 18), width: w, height: 18, color: OURO });
      pg.drawText(limpar(rotulo), { x: x + 8, y: y(top + 13.5), size: tam, font: serifB, color: rgb(1, 1, 1) });
    };
    let nCampo = 0;
    const campo = (nome, valor, x, top, w, h, { tam = 9, multi = false, alinhar = 0 } = {}) => {
      const tf = form.createTextField(nome + (form.getFieldMaybe && form.getFieldMaybe(nome) ? '_' + (++nCampo) : ''));
      if (multi) tf.enableMultiline();
      let v = limpar(valor == null ? '' : String(valor));
      tf.setText(v);
      tf.addToPage(pg, { x, y: y(top + h), width: w, height: h, borderWidth: 0, backgroundColor: rgb(1, 1, 1), textColor: TINTA, font: helv });
      if (!multi) {
        let t = tam;
        while (t > 5.5 && helv.widthOfTextAtSize(v, t) > w - 4) t -= 0.5;
        tf.setFontSize(t);
      } else tf.setFontSize(tam);
      if (alinhar) tf.setAlignment(alinhar);
      return tf;
    };
    const marca = (nome, marcado, x, top, tam = 9) => {
      const cb = form.createCheckBox(nome);
      cb.addToPage(pg, { x, y: y(top + tam), width: tam, height: tam, borderColor: OURO, borderWidth: 1.2, backgroundColor: rgb(1, 1, 1), textColor: TINTA });
      if (marcado) cb.check();
      return cb;
    };
    const CENTRO = 1;

    // cabeçalho
    // título no alto da coluna da direita (x 432–561), sem invadir a caixa do nível
    const direita = (s, top, fonte, tam, cor) => texto(s, W - MX - fonte.widthOfTextAtSize(limpar(s), tam), top, { fonte, tam, cor });
    direita('A LENDA DE GHANOR', 38, serifB, 11.5, OURO);
    direita('FICHA DE DOMÍNIO', 52, serifB, 9.5, TINTA);
    direita(f.mistico ? 'Domínio místico (LB p. 300)' : 'Domínio normal', 65, helvI, 7.5, CINZA);

    // domínio, regente, nível, tesouro
    faixa('DOMÍNIO', MX, 26, 92);
    caixa(MX, 46, 330, 30);
    campo('Domínio', e.identidade.nome, MX + 4, 49, 322, 24, { tam: 15 });
    caixa(MX, 82, 330, 20, { esp: 0.8 });
    campo('Regente', e.identidade.regente, MX + 60, 84, 266, 16, { tam: 9 });
    texto('REGENTE', MX + 6, 95, { fonte: helvB, tam: 8, cor: OURO });
    faixa('NÍVEL', 372, 26, 52, 10);
    caixa(372, 46, 52, 56);
    campo('Nível', f.nivel, 374, 58, 48, 30, { tam: 20, alinhar: CENTRO });
    faixa('TESOURO', 432, 76, 70, 10);
    caixa(432, 96, 129, 32);
    campo('Tesouro', dec(e.tesouro) + ' LO', 436, 100, 121, 24, { tam: 13, alinhar: CENTRO });
    texto('1 LO = 1.000 PP', 506, 89, { tam: 7, cor: CINZA });

    // terreno
    faixa('TERRENO', MX, 116, 92);
    caixa(MX + 92, 116, 210, 18, { esp: 0.8 });
    const terrTxt = f.terreno.nome + (e.terreno.agua ? ', com rio ou mar' : '') + (e.terreno.elementoMistico ? ', elemento místico' + (e.terreno.elementoDescricao ? ' (' + e.terreno.elementoDescricao + ')' : '') : '') + (e.terreno.racaRegente && f.terreno.maxRaca && f.terreno.maxRaca.raca === e.terreno.racaRegente ? (e.terreno.racaRegente === 'elfo' ? ', regente elfo' : ', regente anão') : '');
    campo('Terreno', terrTxt, MX + 95, 117, 205, 16, { tam: 9 });
    texto('NÍVEL', 340, 123, { fonte: helvB, tam: 7, cor: OURO }); texto('MÁXIMO', 340, 131, { fonte: helvB, tam: 7, cor: OURO });
    caixa(372, 116, 52, 18);
    campo('Nível Máximo', f.nivelMaximo, 374, 117, 48, 16, { tam: 10, alinhar: CENTRO });
    faixa('POT. MÁGICO', 432, 136, 70, 7.5);
    caixa(502, 136, 59, 18);
    campo('Potencial Mágico', f.potencialMagico, 504, 137, 55, 16, { tam: 10, alinhar: CENTRO });

    // corte
    faixa('CORTE', MX, 162, 70);
    const cortes = M.CORTES;
    cortes.forEach((c, i) => {
      const cx = MX + (i % 2) * 170;
      const ct = 186 + Math.floor(i / 2) * 32;
      marca('Corte ' + c.nome, e.corte === c.id, cx, ct);
      texto(c.nome.toUpperCase(), cx + 13, ct + 8, { fonte: serifB, tam: 10.5 });
      texto('MANUTENÇÃO ' + c.manutencao + ' LO', cx + 13 + serifB.widthOfTextAtSize(limpar(c.nome.toUpperCase()), 10.5) + 6, ct + 8, { tam: 7.5, cor: CINZA });
      quebrar(limpar(c.efeito), helvI, 7.5, 150).forEach((l, k) => texto(l, cx + 13, ct + 17 + k * 8.5, { fonte: helvI, tam: 7.5, cor: CINZA }));
    });
    linha(372, 372, 162, { esp: 0 });
    pg.drawLine({ start: { x: 366, y: y(160) }, end: { x: 366, y: y(244) }, thickness: 0.8, color: OURO });
    texto('CONSELHEIRO', 374, 170, { fonte: serifB, tam: 9.5 });
    texto('PERÍCIA', 490, 170, { fonte: helvB, tam: 7.5, cor: CINZA });
    for (let i = 0; i < 3; i++) {
      const ct = 176 + i * 22;
      const cons = f.conselheiros[i];
      linha(374, 482, ct + 18);
      linha(490, W - MX, ct + 18);
      campo('Conselheiro ' + (i + 1), cons ? cons.meta.nome + (cons.nome ? ' (' + cons.nome + ')' : '') : '', 374, ct + 3, 108, 14, { tam: 8.5 });
      campo('Perícia do conselheiro ' + (i + 1), cons ? R.porId.PERICIA[cons.meta.pericia].nome : '', 490, ct + 3, W - MX - 490, 14, { tam: 8.5 });
    }

    // popularidade e fortificação
    faixa('POPULARIDADE', MX, 254, 112);
    const pops = M.POPULARIDADE.slice().reverse();
    pops.forEach((p, i) => {
      const cx = MX + 120 + (i < 3 ? 0 : 128);
      const ct = 252 + (i < 3 ? i : i - 3) * 19;
      marca('Popularidade ' + p.nome, !f.mistico && e.popularidade === p.id, cx, ct);
      texto(p.nome.toUpperCase(), cx + 13, ct + 8, { fonte: serifB, tam: 10 });
      const mod = p.mod > 0 ? '+' + p.mod : p.mod < 0 ? '–' + Math.abs(p.mod) : 'sem mod.';
      texto(mod, cx + 13 + serifB.widthOfTextAtSize(limpar(p.nome.toUpperCase()), 10) + 5, ct + 8, { fonte: helvI, tam: 7.5, cor: CINZA });
    });
    marca('Revolta', !f.mistico && !!e.revolta, MX + 248, 309);
    texto('REVOLTA', MX + 261, 317, { fonte: serifB, tam: 10, cor: rgb(0.55, 0.16, 0.11) });
    const notaPop = f.mistico ? 'Domínio místico: sem população, sem popularidade.' : 'Em ações de domínio: ' + R.sinal(f.pop.mod) + ' pela popularidade.';
    quebrar(limpar(notaPop), helvI, 7.5, 108).forEach((l, k) => texto(l, MX + 2, 284 + k * 9, { fonte: helvI, tam: 7.5, cor: CINZA }));
    faixa('FORTIFICAÇÃO', 432, 250, 129, 10.5);
    caixa(432, 268, 129, 52);
    campo('Fortificação', f.fortificacao, 436, 272, 121, 30, { tam: 20, alinhar: CENTRO });
    texto('soma das construções', 459, 314, { tam: 7, cor: CINZA });

    // construções
    const topC = 336;
    caixa(MX, topC, W - 2 * MX, 294, { cor: TINTA, esp: 1.2 });
    texto('CONSTRUÇÕES', MX + 8, topC + 16, { fonte: serifB, tam: 11 });
    texto(`${f.construcoesContam} de ${f.maxConstrucoes} (3 × nível)`, MX + 96, topC + 16, { fonte: helvI, tam: 7.5, cor: CINZA });
    texto('Custo', 268, topC + 16, { fonte: helvB, tam: 7.5, cor: CINZA });
    texto('Benefício', 312, topC + 16, { fonte: helvB, tam: 7.5, cor: CINZA });
    const LINHAS_C = 15;
    // o campo da página 1 é uma linha só: descrição longa vai inteira para o anexo, aqui fica a frase da tabela
    const benefCurto = (c) => (c.beneficio && c.beneficio.length > 70 && c.meta ? c.meta.beneficio : c.beneficio || '');
    const listaC = f.construcoes;
    for (let i = 0; i < LINHAS_C; i++) {
      const ct = topC + 22 + i * 17.8;
      linha(MX + 8, 258, ct + 15, { cor: CINZA, esp: 0.5 });
      linha(266, 304, ct + 15, { cor: CINZA, esp: 0.5 });
      linha(312, W - MX - 8, ct + 15, { cor: CINZA, esp: 0.5 });
      const c = i === LINHAS_C - 1 && listaC.length > LINHAS_C ? { nome: `(+${listaC.length - LINHAS_C + 1} no anexo)`, custo: null, beneficio: '' } : listaC[i];
      campo('Construção ' + (i + 1), c ? c.nome + (c.beneficiario ? ' · ' + c.beneficiario : '') : '', MX + 8, ct + 2, 250, 13, { tam: 9 });
      campo('Custo ' + (i + 1), c && c.custo != null ? c.custo + ' LO' : c ? '—' : '', 266, ct + 2, 38, 13, { tam: 8.5, alinhar: CENTRO });
      campo('Benefício ' + (i + 1), c ? benefCurto(c) : '', 312, ct + 2, W - MX - 8 - 312, 13, { tam: 8 });
    }

    // tropas
    const topT = 640;
    caixa(MX, topT, W - 2 * MX, 128, { cor: TINTA, esp: 1.2 });
    texto('TROPAS', MX + 8, topT + 16, { fonte: serifB, tam: 11 });
    texto(`Poder total ${dec(f.poderTotal)} · até ${f.maxUnidadesAventura} em aventura`, MX + 62, topT + 16, { fonte: helvI, tam: 7.5, cor: CINZA });
    const colT = [[262, 'Quantidade', 46], [314, 'Manutenção', 50], [370, 'Poder', 34], [410, 'Desloc.', 40], [456, 'Defesa', 36], [498, 'Dano', W - MX - 8 - 498]];
    colT.forEach(([x, r]) => texto(r, x, topT + 16, { fonte: helvB, tam: 7.5, cor: CINZA }));
    const LINHAS_T = 5;
    for (let i = 0; i < LINHAS_T; i++) {
      const ct = topT + 22 + i * 20;
      const u = i === LINHAS_T - 1 && f.tropas.length > LINHAS_T ? null : f.tropas[i];
      linha(MX + 8, 254, ct + 16, { cor: CINZA, esp: 0.5 });
      colT.forEach(([x, , w]) => linha(x, x + w, ct + 16, { cor: CINZA, esp: 0.5 }));
      const extra = i === LINHAS_T - 1 && f.tropas.length > LINHAS_T ? `(+${f.tropas.length - LINHAS_T + 1} no anexo)` : '';
      campo('Tropa ' + (i + 1), u ? u.nome + (u.temporaria ? ' (até o fim do turno)' : '') : extra, MX + 8, ct + 3, 246, 13, { tam: 9 });
      const vals = u ? [u.qtd, dec(u.manutencaoTotal) + ' LO', dec(u.poderTotal), u.desl || '', u.defesa || '', u.dano || ''] : ['', '', '', '', '', ''];
      const nomes = ['Quantidade', 'Manutenção', 'Poder', 'Deslocamento', 'Defesa', 'Dano'];
      colT.forEach(([x, , w], k) => campo(nomes[k] + ' ' + (i + 1), vals[k], x, ct + 3, w, 13, { tam: 8.5, alinhar: CENTRO }));
    }

    // rodapé com o que o app calculou
    const rod = [
      ['Manutenção/turno', dec(f.manutencao) + ' LO'],
      ['Impostos (b/m/a)', f.mistico ? '—' : [f.impostos.baixos, f.impostos.medios, f.impostos.altos].join(' / ')],
      ['Ações/turno', String(f.acoesPorTurno)],
      ['Mod. em ações', R.sinal(f.modAcoes)],
      [f.mistico ? 'PM extras' : 'População', f.mistico ? '+' + f.pmExtra + ' PM' : f.populacao],
    ];
    let rx = MX;
    const larg = [92, 128, 64, 70, W - 2 * MX - 92 - 128 - 64 - 70];
    rod.forEach(([r, v], k) => {
      texto(r.toUpperCase(), rx + 2, 780, { fonte: helvB, tam: 6.5, cor: OURO });
      caixa(rx, 783, larg[k] - 6, 16, { esp: 0.7 });
      campo('Rodapé ' + r, v, rx + 2, 784, larg[k] - 10, 14, { tam: 8 });
      rx += larg[k];
    });
    texto('Regras de domínios: A Lenda de Ghanor RPG (Jambô), LB p. 288–304. Ficha gerada pelo Ghanor Domínios; os campos continuam editáveis.', MX, 818, { fonte: helvI, tam: 6.5, cor: CINZA });

    // ---------- visão do domínio: o mapa ilustrado ----------
    if (op.visao && G.visao) {
      const pv = pdf.addPage([W, H]);
      pv.drawText(limpar('VISÃO DO DOMÍNIO'), { x: MX, y: H - 60, size: 16, font: serifB, color: OURO });
      pv.drawText(limpar(e.identidade.nome || 'Domínio sem nome'), { x: MX, y: H - 84, size: 20, font: serifB, color: TINTA });
      pv.drawText(limpar('A sede no centro; cada construção no bairro da perícia que a ergue. Marca vermelha: construção com pendência de regra.'), { x: MX, y: H - 102, size: 8, font: helvI, color: CINZA });
      G.visao.pdf(pv, f, e, { rgb, helv, helvB, serifB, limpar, x: MX, topo: 118, largura: W - 2 * MX, alturaPagina: H });
      pv.drawText(limpar('Ghanor Domínios · regras de A Lenda de Ghanor RPG (Jambô), LB p. 288–304'), { x: MX, y: 28, size: 6.5, font: helvI, color: CINZA });
    }

    // ---------- anexos ----------
    const anexo = { pagina: null, topo: 0 };
    const LARG = W - 2 * MX;
    const novaPagina = () => {
      anexo.pagina = pdf.addPage([W, H]);
      anexo.topo = 44;
      anexo.pagina.drawText(limpar((e.identidade.nome || 'Domínio') + ' — anexo'), { x: MX, y: H - 26, size: 7.5, font: helvI, color: CINZA });
    };
    const garantir = (h) => { if (!anexo.pagina || anexo.topo + h > H - 40) novaPagina(); };
    const escrever = (s, { fonte = helv, tam = 9, cor = TINTA, recuo = 0, depois = 2, entre = 1.3 } = {}) => {
      const linhas = quebrar(limpar(s), fonte, tam, LARG - recuo);
      linhas.forEach((l) => {
        garantir(tam * entre);
        anexo.pagina.drawText(l, { x: MX + recuo, y: H - anexo.topo - tam, size: tam, font: fonte, color: cor });
        anexo.topo += tam * entre;
      });
      anexo.topo += depois;
    };
    const titulo = (s) => {
      garantir(110); // faixa + algumas linhas: nada de título sozinho no pé da página
      if (anexo.topo > 50) anexo.topo += 8;
      anexo.pagina.drawRectangle({ x: MX, y: H - anexo.topo - 20, width: LARG, height: 20, color: OURO });
      anexo.pagina.drawText(limpar(s.toUpperCase()), { x: MX + 8, y: H - anexo.topo - 14.5, size: 11.5, font: serifB, color: rgb(1, 1, 1) });
      anexo.topo += 28;
    };
    const subtitulo = (s, extra) => {
      garantir(60);
      anexo.pagina.drawText(limpar(s), { x: MX, y: H - anexo.topo - 11, size: 11, font: serifB, color: TINTA });
      if (extra) anexo.pagina.drawText(limpar(extra), { x: MX + serifB.widthOfTextAtSize(limpar(s), 11) + 6, y: H - anexo.topo - 11, size: 8, font: helvI, color: CINZA });
      anexo.topo += 15;
    };
    const tabela = (cab, linhas, larguras, { tam = 8 } = {}) => {
      const desenhar = (cells, negrito, fundo) => {
        const quebras = cells.map((c, k) => quebrar(limpar(c == null ? '' : String(c)), negrito ? helvB : helv, tam, larguras[k] - 6));
        const h = Math.max(...quebras.map((q) => q.length)) * tam * 1.25 + 4;
        garantir(h);
        if (fundo) anexo.pagina.drawRectangle({ x: MX, y: H - anexo.topo - h, width: LARG, height: h, color: OURO_CLARO });
        let x = MX;
        quebras.forEach((q, k) => {
          q.forEach((l, j) => anexo.pagina.drawText(l, { x: x + 3, y: H - anexo.topo - 2 - tam - j * tam * 1.25, size: tam, font: negrito ? helvB : helv, color: TINTA }));
          x += larguras[k];
        });
        anexo.topo += h;
        anexo.pagina.drawLine({ start: { x: MX, y: H - anexo.topo }, end: { x: MX + LARG, y: H - anexo.topo }, thickness: 0.4, color: OURO });
      };
      desenhar(cab, true, true);
      linhas.forEach((l) => desenhar(l, false));
      anexo.topo += 6;
    };
    const rotulado = (r, v) => { if (v) escrever(r + ': ' + v, { tam: 9 }); };

    if (op.identidade) {
      const id = e.identidade;
      const temAlgo = [id.lema, id.brasao, id.gentilico, id.localizacao, id.comunidades, id.descricao, id.jogador, e.notas, e.membros].some(Boolean);
      if (temAlgo) {
        titulo('Identidade do domínio');
        rotulado('Regente', id.regente);
        rotulado('Jogador(es)', id.jogador);
        rotulado('Lema', id.lema ? '"' + id.lema + '"' : '');
        rotulado('Brasão', id.brasao);
        rotulado('Gentílico', id.gentilico);
        rotulado('Localização', id.localizacao);
        rotulado('Comunidades', id.comunidades);
        if (id.descricao) { anexo.topo += 3; escrever(id.descricao, { tam: 9 }); }
        if (e.opcoes.grupo && e.membros) rotulado('Conselho que governa (Domínios e o Grupo, LB p. 300)', e.membros);
        if (e.notas) { subtitulo('Notas'); escrever(semMarkdown(e.notas), { tam: 9 }); }
      }
    }

    if (op.resumo) {
      titulo('Resumo calculado');
      const linhasR = [
        ['Nível', `${f.nivel}${f.mistico ? '' : ' — ' + f.impostos.nome} (máximo ${f.nivelMaxDominio})`],
        ['População', f.populacao],
        ['Terreno', `${f.terreno.nome}: nível máximo ${f.nivelMaximo}, potencial mágico ${f.potencialMagico}`],
        ['Corte', `${f.corte.nome}: manutenção ${f.corte.manutencao} LO; ${f.corte.efeito.toLowerCase()}`],
        ['Popularidade', f.mistico ? 'Domínio místico: não tem' : `${f.pop.nome} (${R.sinal(f.pop.mod)} em ações)${e.revolta ? ' — REVOLTA' : ''}`],
        ['Fortificação', f.fortificacaoDetalhe.length ? f.fortificacaoDetalhe.map((x) => `${x.fonte} ${R.sinal(x.valor)}`).join('; ') + ` = ${f.fortificacao}` : '0'],
        ['Impostos por turno', f.mistico ? `Domínio místico: ${f.nivel} LO (1 por nível)` : `baixos ${f.impostos.baixos}, médios ${f.impostos.medios}, altos ${f.impostos.altos} LO`],
        ['Rendas de construções', f.rendas.filter((r) => !r.sempre).map((r) => `${r.fonte}: ${r.dados} LO`).join('; ') || '—'],
        ['Manutenção por turno', `${dec(f.manutencao)} LO (corte ${f.manutCorte} + tropas ${dec(f.manutTropas)})`],
        ['Eventos aleatórios', f.nivel >= 3 ? `1d%${f.modEventos ? ' ' + f.modEventos + '%' : ''}${f.aqueduto ? '; Aqueduto: rola duas vezes e escolhe' : ''}` : 'Nível 1 e 2 não rolam eventos'],
        ['Ações por turno', `${f.acoesPorTurno} (contam como a ação de interlúdio do regente)`],
        ['Modificador em ações', f.modDetalhe.length ? f.modDetalhe.map((x) => `${x.fonte} ${R.sinal(x.valor)}`).join('; ') : '+0'],
        ['Tropas', `${f.totalUnidades} unidades, Poder ${dec(f.poderTotal)}; até ${f.maxUnidadesAventura} numa aventura`],
      ];
      if (f.mistico) linhasR.push(['Poderes mágicos', `+${f.pmExtra} PM para o regente (nível²), mesmo fora do domínio`]);
      tabela(['Característica', 'Valor'], linhasR, [130, LARG - 130]);
      const todos = [...f.avisos.map((a) => 'Atenção: ' + a), ...f.info];
      if (todos.length) { subtitulo('Avisos'); todos.forEach((a) => escrever('• ' + a, { tam: 8.5 })); }
    }

    if (op.acoes) {
      titulo('Ações de domínio');
      escrever(`Regente de ${f.nivelRegente}º nível (treino +${f.treino}). Bônus = perícia na ficha + treino dado por conselheiro (se não for treinado) + corte e popularidade${f.tem('banhos-publicos') ? ' (+5 dos Banhos Públicos em Governar)' : ''}.`, { tam: 8.5, cor: CINZA });
      tabela(['Ação', 'Teste', 'CD', 'Custo', 'Efeito'], f.acoes.filter((a) => a.disponivel).map((a) => {
        let teste = 'Sem teste';
        if (a.pericia === 'construcao') teste = 'Perícia da construção';
        else if (a.pericia === 'evento') teste = 'Perícia do evento';
        else if (a.pericia) teste = R.porId.PERICIA[a.pericia].nome + ' ' + R.sinal(a.bonus);
        return [a.nome, teste, a.cdValor != null ? a.cdValor : '—', a.custoTexto, a.efeito];
      }), [86, 92, 26, 96, LARG - 300]);
      const usadas = M.PERICIAS.filter((p) => f.pericias[p.id].base || f.pericias[p.id].conselheiro);
      if (usadas.length) tabela(['Perícia', 'Na ficha', 'Conselheiro', 'Total'], usadas.map((p) => {
        const s = f.pericias[p.id];
        return [p.nome + (s.treinada ? ' (treinada)' : ''), R.sinal(s.base), s.conselheiro ? s.conselheiro + (s.extra ? ' +' + s.extra : ' (já treinada)') : '—', R.sinal(s.total)];
      }), [130, 70, 160, LARG - 360]);
    }

    if (op.construcoes && f.construcoes.length) {
      titulo('Construções');
      f.construcoes.forEach((c) => {
        const tx = c.meta ? T.construcoes[c.meta.nome] : null;
        subtitulo(c.nome, c.meta ? `${R.porId.PERICIA[c.pericia].nome} · ${c.custo} LO · LB p. ${tx ? tx.pagina : '291–297'}` : 'construção própria');
        escrever('Benefício: ' + c.beneficio, { fonte: helvB, tam: 8.5 });
        if (c.beneficiario) escrever('Beneficiário: ' + c.beneficiario, { tam: 8.5 });
        if (tx) escrever(semMarkdown(tx.descricao), { tam: 8.5 });
        if (tx && tx.extra) escrever(semMarkdown(tx.extra).replace(/\|/g, ' ').replace(/-{3,}/g, ''), { tam: 8, cor: CINZA });
        [...(c.problemas || []), ...(c.notas || [])].forEach((n) => escrever('• ' + n, { fonte: helvI, tam: 8, cor: CINZA }));
        if (c.nota) escrever('Nota: ' + c.nota, { fonte: helvI, tam: 8, cor: CINZA });
        anexo.topo += 4;
      });
    }

    if (f.tropas.length > LINHAS_T - 1 || f.tropas.some((u) => u.nota)) {
      titulo('Tropas');
      tabela(['Tropa', 'Qtd.', 'Manutenção', 'Poder', 'Desl.', 'Defesa', 'Dano', 'Notas'], f.tropas.map((u) => [u.nome + (u.temporaria ? ' (temporária)' : ''), u.qtd, dec(u.manutencaoTotal) + ' LO', dec(u.poderTotal), u.desl, u.defesa, u.dano, u.nota]), [110, 30, 60, 38, 38, 38, 48, LARG - 362]);
    }

    if (op.regras) {
      titulo('Regras rápidas');
      subtitulo('Turno de domínio', 'LB p. 299 — no fim de cada aventura, se houver regente');
      escrever('1. Eventos: só domínios de nível 3 ou mais rolam 1d% na Tabela 8-13 (Madeireira –10%, Mina –20%); com Aqueduto, rola duas vezes e escolhe.', { tam: 8.5 });
      escrever('2. Impostos: escolha baixos, médios ou altos e role a Tabela 8-12, mais as rendas das construções. Pague a corte (se não pagar: corte –1 categoria e –5 nas ações deste turno) e as tropas (a que não for paga é perdida). Impostos baixos: popularidade +1; altos: –1. Posto de Pedágio: +1 LO por nível com impostos altos. Em revolta, os impostos são 0 LO.', { tam: 8.5 });
      escrever('3. Ações: duas ações de domínio (três com corte rica); contam como a ação de interlúdio do regente. Teste e gasto: o gasto é pago mesmo se a ação falhar.', { tam: 8.5 });
      tabela(['Nível', 'Descrição', 'Baixos', 'Médios', 'Altos'], M.IMPOSTOS.slice(1).map((i) => [i.nivel, i.nome, i.baixos, i.medios, i.altos]), [36, 190, 90, 90, LARG - 406]);
      subtitulo('Tabela 8-13: Eventos', 'LB p. 303 — resolver: CD 25 + nível do domínio');
      tabela(['d%', 'Evento', 'Efeito'], M.EVENTOS.map((ev) => [ev.de === ev.ate ? ev.de : `${String(ev.de).padStart(2, '0')}–${String(ev.ate).padStart(2, '0')}`, ev.nome, ev.resumo]), [46, 100, LARG - 146]);
      subtitulo('Batalhas', 'LB p. 303 — Guerra oposta; o maior Poder soma a diferença; o regente soma a Fortificação');
      tabela(['Resultado do regente', 'Consequência'], [['Vence por 10+', M.BATALHA[0].texto], ['Vence por 5+', M.BATALHA[1].texto], ['Vence', M.BATALHA[2].texto], ['Perde', M.BATALHA[3].texto], ['Perde por 5+', M.BATALHA[4].texto], ['Perde por 10+', M.BATALHA[5].texto]], [110, LARG - 110]);
    }

    if (op.historico && e.historico && e.historico.length) {
      titulo('Histórico de turnos');
      e.historico.forEach((h) => {
        subtitulo(`Turno ${h.numero}`, [h.data, h.resumo].filter(Boolean).join(' · '));
        (h.log || []).forEach((l) => escrever('• ' + l, { tam: 8.5 }));
        anexo.topo += 3;
      });
    }

    const bytes = await pdf.save({ updateFieldAppearances: true });
    return { bytes, paginas: pdf.getPageCount() };
  }

  G.pdf = { gerarPDF };
})(typeof window !== 'undefined' ? window : globalThis);
