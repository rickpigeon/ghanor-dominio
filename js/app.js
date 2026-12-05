/*
 * Ghanor Domínios: interface. Seções de edição, painel ao vivo, turno de domínio guiado,
 * regras e exportação. JavaScript clássico, para abrir o index.html direto do disco.
 */
(function () {
  'use strict';
  const G = window.GHANOR;
  const R = G.regras;
  const M = G.mecanica;
  const T = G.textos;
  const P = G.predefinidos;
  const CHAVE = 'ghanor-dominios:v1';
  const { TERRENO, CORTE, POP, PERICIA, CONSELHEIRO, CONSTRUCAO, UNIDADE } = R.porId;

  // ---------- utilidades ----------
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dec = (n) => String(Math.round((Number(n) || 0) * 100) / 100).replace('.', ',').replace('-', '–');
  const lo = (n) => dec(n) + ' LO';
  const sinal = (n) => R.sinal(n);
  const nomePer = (id) => (PERICIA[id] ? PERICIA[id].nome : id || '—');
  const nomeC = (id) => (CONSTRUCAO[id] ? CONSTRUCAO[id].nome : id);

  const IC = {
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    alerta: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.4" r=".9" fill="currentColor" stroke="none"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="8" r=".9" fill="currentColor" stroke="none"/>',
    dado: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="9" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="9" cy="15" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r="1.3" fill="currentColor" stroke="none"/>',
    baixar: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    abrir: '<path d="M4 7.5V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9.5a2 2 0 0 0-2-2h-6.5L9.5 5H6a2 2 0 0 0-2 2.5z"/>',
    salvar: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    menos: '<path d="M5 12h14"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    direita: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    lixo: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>',
    casa: '<path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5"/>',
    castelo: '<path d="M4 20V9l2-1.5L8 9V6l2-1.5L12 6l2-1.5L16 6v3l2-1.5L20 9v11z"/><path d="M10 20v-4h4v4"/>',
    mapa: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
    coroa: '<path d="M4 18h16l1-10-5 4-4-6-4 6-5-4z"/>',
    bloco: '<rect x="3.5" y="4" width="17" height="16" rx="1.5"/><path d="M3.5 10h17M3.5 15h17M9 4v6M15 10v5M9 15v5"/>',
    escudo: '<path d="M12 3 5 6v6c0 4.2 3 7.5 7 9 4-1.5 7-4.8 7-9V6z"/>',
    pessoa: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.7 3.6-6 7-6s6.2 2.3 7 6"/>',
    ampulheta: '<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',
    livro: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/>',
    pergaminho: '<path d="M7 4h11a2 2 0 0 1 2 2v1h-4M7 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7"/><path d="M9 9h6M9 13h6M9 17h3"/>',
    pdf: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    espadas: '<path d="M4 4l9 9M20 4l-9 9M6 15l3 3M18 15l-3 3M4 20l3-3M20 20l-3-3"/>',
    vista: '<path d="M3 19.5 8.5 12l4 5 3-3.5 5.5 6z"/><circle cx="16" cy="7.5" r="2.2"/>',
    olhoFechado: '<path d="M3 12c2.5-4 5.5-6 9-6s6.5 2 9 6c-2.5 4-5.5 6-9 6s-6.5-2-9-6z"/><path d="M4 4l16 16"/>',
  };
  const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

  // ícones desenhados do domínio (js/dados/icones.js): construções, terrenos, cortes e tropas
  const ICS = () => G.icones || {};
  function icone(icn, cls) {
    if (!icn) return '';
    return `<svg class="ico ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${(icn.s || []).map((d) => `<path d="${d}"/>`).join('')}${(icn.f || []).map((d) => `<path class="f" d="${d}"/>`).join('')}</svg>`;
  }
  const icConstr = (c) => icone((c.id && (ICS().construcoes || {})[c.id]) || (ICS().extras || {}).propria);
  const corPer = (p) => (G.visao && G.visao.COR[p]) || '#5f5547';
  const medalha = (c, grande) => `<span class="medalha ${grande ? 'grande' : ''}" style="--c:${corPer(c.personalizada ? 'propria' : c.pericia)}">${icConstr(c)}</span>`;
  const medalhaDe = (icn, cor, grande) => (icn ? `<span class="medalha ${grande ? 'grande' : ''}" style="--c:${cor || 'var(--tinta)'}">${icone(icn)}</span>` : '');

  // Markdown simples dos livros convertidos → HTML
  function inline(s, termo) {
    let h = esc(s).replace(/\[([^\]]+)\]\(#[^)]*\)/g, '$1');
    if (termo) {
      const re = new RegExp('(' + termo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      h = h.replace(re, '<mark>$1</mark>');
    }
    return h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\\$/, '');
  }
  function md(texto, termo) {
    if (!texto) return '';
    const linhas = String(texto).replace(/\r/g, '').split('\n');
    let html = '';
    let i = 0;
    while (i < linhas.length) {
      const l = linhas[i];
      if (!l.trim() || /^\s*(-{3,}|\*{3,})\s*$/.test(l)) { i++; continue; }
      const h = l.match(/^(#{2,4}) (.*)$/);
      if (h) { html += h[1].length <= 3 ? `<h3>${inline(h[2], termo)}</h3>` : `<h4>${inline(h[2], termo)}</h4>`; i++; continue; }
      if (/^\s*\|/.test(l)) {
        const rows = [];
        while (i < linhas.length && /^\s*\|/.test(linhas[i])) { rows.push(linhas[i]); i++; }
        const cel = rows.filter((r) => !/^\s*\|[\s:|-]+\|\s*$/.test(r)).map((r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
        html += '<div class="rolavel"><table>' + cel.map((r, k) => '<tr>' + r.map((c) => (k ? `<td>${inline(c, termo)}</td>` : `<th>${inline(c, termo)}</th>`)).join('') + '</tr>').join('') + '</table></div>';
        continue;
      }
      if (/^>/.test(l)) {
        const bloco = [];
        while (i < linhas.length && /^>/.test(linhas[i])) { bloco.push(linhas[i].replace(/^>\s?/, '')); i++; }
        html += '<blockquote>' + md(bloco.join('\n'), termo) + '</blockquote>';
        continue;
      }
      if (/^\s*([-•]|\d+\.) /.test(l)) {
        const itens = [];
        while (i < linhas.length && /^\s*([-•]|\d+\.) /.test(linhas[i])) { itens.push(linhas[i].replace(/^\s*([-•]|\d+\.) /, '')); i++; }
        html += '<ul>' + itens.map((x) => `<li>${inline(x, termo)}</li>`).join('') + '</ul>';
        continue;
      }
      const par = [];
      while (i < linhas.length && linhas[i].trim() && !/^(#{2,4} |\s*\||>|\s*([-•]|\d+\.) )/.test(linhas[i])) { par.push(linhas[i]); i++; }
      html += `<p>${inline(par.join(' '), termo)}</p>`;
    }
    return html;
  }

  // ---------- banco de domínios (localStorage) ----------
  function normalizar(s) {
    const n = R.estadoNovo();
    return {
      ...n, ...s,
      identidade: { ...n.identidade, ...(s.identidade || {}) },
      terreno: { ...n.terreno, ...(s.terreno || {}) },
      regente: { ...n.regente, ...(s.regente || {}), pericias: { ...n.regente.pericias, ...((s.regente || {}).pericias || {}) } },
      opcoes: { ...n.opcoes, ...(s.opcoes || {}) },
      construcoes: (s.construcoes || []).map((c) => ({ uid: c.uid || R.uid(), ...c })),
      tropas: (s.tropas || []).map((u) => ({ uid: u.uid || R.uid(), ...u })),
      conselheiros: s.conselheiros || [],
      eventosAtivos: s.eventosAtivos || [],
      historico: s.historico || [],
    };
  }
  function carregarBanco() {
    try {
      const b = JSON.parse(localStorage.getItem(CHAVE));
      if (b && b.dominios) {
        Object.keys(b.dominios).forEach((k) => { b.dominios[k] = normalizar(b.dominios[k]); });
        if (!b.dominios[b.atual]) b.atual = Object.keys(b.dominios)[0] || null;
        return b;
      }
    } catch (err) { /* estado inválido: começa do zero */ }
    return { atual: null, dominios: {} };
  }
  const banco = carregarBanco();
  let estado = banco.atual ? banco.dominios[banco.atual] : null;
  let salvarTimer = null;
  function salvar() {
    clearTimeout(salvarTimer);
    salvarTimer = setTimeout(() => {
      try { localStorage.setItem(CHAVE, JSON.stringify(banco)); } catch (err) { voo('Não deu para salvar no navegador: ' + err.message); }
    }, 150);
  }
  // fechar a aba logo depois de editar não pode perder a última mudança
  window.addEventListener('pagehide', () => {
    if (!salvarTimer) return;
    clearTimeout(salvarTimer);
    try { localStorage.setItem(CHAVE, JSON.stringify(banco)); } catch (err) { /* sem espaço: nada a fazer na saída */ }
  });
  function novoDominio(e) {
    const id = 'd' + Date.now().toString(36) + R.uid().slice(0, 3);
    banco.dominios[id] = normalizar(e);
    banco.atual = id;
    estado = banco.dominios[id];
    salvar();
  }

  // ---------- estado da interface ----------
  const ui = {
    secao: estado ? 'visao' : 'inicio',
    filtroPer: '', busca: '', soDisponiveis: false,
    regra: 0, buscaRegras: '',
    escolhas: {},
    acao: { tipo: 'governar', construcao: '', modoCorte: 'aumentar', slot: 0, conselheiro: 'castelao', financas: 'pp-lo', quantia: 1, unidade: 'milicia', qtd: 1, dados: 1, evento: '', pericia: '', outros: 0, d20: '', texto: '' },
    pdf: { visao: true, identidade: true, resumo: true, acoes: true, construcoes: true, regras: false, historico: true },
    visaoSel: null,
    abertos: new Set(),
    mestre: false,
    impostosTipo: 'medios',
  };

  const SECOES = [
    { id: 'inicio', nome: 'Domínios', ic: 'casa', sempre: true },
    { sep: 'Ficha' },
    { id: 'visao', nome: 'Visão do domínio', ic: 'vista' },
    { id: 'dominio', nome: 'Domínio', ic: 'castelo' },
    { id: 'terreno', nome: 'Terreno', ic: 'mapa' },
    { id: 'corte', nome: 'Corte e povo', ic: 'coroa' },
    { id: 'construcoes', nome: 'Construções', ic: 'bloco' },
    { id: 'tropas', nome: 'Tropas', ic: 'escudo' },
    { id: 'regente', nome: 'Regente e ações', ic: 'pessoa' },
    { sep: 'Jogo' },
    { id: 'turno', nome: 'Turno de domínio', ic: 'ampulheta' },
    { id: 'historico', nome: 'Histórico', ic: 'pergaminho' },
    { id: 'regras', nome: 'Regras', ic: 'livro', sempre: true },
    { id: 'exportar', nome: 'Exportar PDF', ic: 'pdf' },
  ];

  const $ = (sel) => document.querySelector(sel);
  const corpo = $('#corpo');
  let vooTimer = null;
  function voo(msg) {
    const el = $('#voo');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(vooTimer);
    vooTimer = setTimeout(() => { el.hidden = true; }, 3800);
  }

  // ---------- render ----------
  let ficha = null;
  function render(focar) {
    if (!estado && !SECOES.find((s) => s.id === ui.secao && s.sempre)) ui.secao = 'inicio';
    ficha = estado ? R.calcular(estado) : null;
    const ativo = document.activeElement;
    const chaveFoco = ativo && ativo.dataset ? ativo.dataset.foco : null;
    const selIni = ativo && 'selectionStart' in ativo ? ativo.selectionStart : null;
    renderNav();
    const fn = SECAO_FN[ui.secao] || secInicio;
    const roloAntes = corpo.querySelector('.mapa-rolo');
    const roloX = roloAntes ? roloAntes.scrollLeft : null;
    corpo.innerHTML = fn();
    // no celular o mapa rola de lado: mantém a posição, ou começa no centro (a sede)
    const rolo = corpo.querySelector('.mapa-rolo');
    if (rolo && rolo.scrollWidth > rolo.clientWidth) rolo.scrollLeft = roloX != null ? roloX : (rolo.scrollWidth - rolo.clientWidth) / 2;
    renderPainel();
    $('#marca-nome').textContent = estado && estado.identidade.nome ? estado.identidade.nome : 'editor de domínios e turnos';
    if (chaveFoco) {
      const el = corpo.querySelector(`[data-foco="${CSS.escape(chaveFoco)}"]`);
      if (el) { el.focus(); try { if (selIni != null && el.setSelectionRange && el.type !== 'number') el.setSelectionRange(selIni, selIni); } catch (err) { /* nada */ } }
    }
    if (focar) { corpo.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }
  }

  function renderNav() {
    const pend = (id) => {
      if (!ficha) return '';
      if (id === 'construcoes') return ficha.construcoes.filter((c) => c.problemas.length).length;
      if (id === 'corte') return ficha.conselheiros.length < ficha.corte.conselheiros || ficha.conselheirosExtras.length ? '!' : '';
      if (id === 'turno' && estado.turno) return 'ativo';
      return '';
    };
    $('#nav').innerHTML = '<ol>' + SECOES.map((s) => {
      if (s.sep) return `<li class="sep">${esc(s.sep)}</li>`;
      const desab = !estado && !s.sempre;
      const p = desab ? '' : pend(s.id);
      return `<li class="${ui.secao === s.id ? 'atual' : ''}"><button data-acao="ir" data-secao="${s.id}" ${desab ? 'disabled style="opacity:.45;cursor:not-allowed"' : ''} ${ui.secao === s.id ? 'aria-current="page"' : ''}>${ic(s.ic)}<span>${esc(s.nome)}</span>${p ? `<span class="pend ${p === 'ativo' ? 'vivo' : ''}">${esc(p)}</span>` : '<span></span>'}</button></li>`;
    }).join('') + '</ol>';
    // no celular a navegação vira uma faixa horizontal: mantém a seção atual à vista
    const ol = $('#nav ol');
    const at = ol && ol.querySelector('li.atual');
    if (at && ol.scrollWidth > ol.clientWidth) ol.scrollLeft += at.getBoundingClientRect().left - ol.getBoundingClientRect().left - (ol.clientWidth - at.offsetWidth) / 2;
  }

  function renderPainel() {
    const el = $('#painel');
    if (!estado) { el.innerHTML = '<div class="painel-in"><h2>Nenhum domínio</h2><p class="quem">Escolha um predefinido ou comece do zero.</p></div>'; return; }
    const f = ficha;
    const e = estado;
    const pct = Math.min(100, Math.round((f.construcoesContam / Math.max(1, f.maxConstrucoes)) * 100));
    el.innerHTML = `<div class="painel-in">
      <h2>${esc(e.identidade.nome || 'Domínio sem nome')}</h2>
      <p class="quem">${esc(e.identidade.regente || 'sem regente')}${f.mistico ? ' · místico' : ''}</p>
      <div class="painel-stats">
        <div><small>Nível</small><b>${f.nivel}<small>/${f.nivelMaxDominio}</small></b></div>
        <div><small>Tesouro</small><b>${dec(e.tesouro)}<small> LO</small></b></div>
        <div><small>Fortif.</small><b>${f.fortificacao}</b></div>
        <div><small>Corte</small><b style="font-size:15px">${esc(f.corte.nome)}</b></div>
        <div><small>Popular.</small><b style="font-size:15px">${f.mistico ? '—' : esc(f.pop.nome)}${e.revolta && !f.mistico ? ' ⚑' : ''}</b></div>
        <div><small>Ações</small><b>${f.acoesPorTurno}<small> ${sinal(f.modAcoes)}</small></b></div>
      </div>
      <h3>Construções <small>${f.construcoesContam} de ${f.maxConstrucoes}</small></h3>
      <div class="barra ${f.construcoesContam > f.maxConstrucoes ? 'cheia' : ''}"><i style="transform:scaleX(${pct / 100})"></i></div>
      <h3>Por turno</h3>
      <ul>
        ${f.mistico ? `<li><span>Renda mística</span><b>${f.nivel} LO</b></li>` : `<li><span>Impostos b/m/a</span><b>${esc([f.impostos.baixos, f.impostos.medios, f.impostos.altos].join(' / '))}</b></li>`}
        ${f.rendas.filter((r) => !r.sempre).map((r) => `<li><span>${esc(r.fonte)}</span><b>${esc(r.dados)}</b></li>`).join('')}
        <li><span>Manutenção</span><b>${f.manutencao ? '–' : ''}${lo(f.manutencao)}</b></li>
        ${f.mistico ? `<li><span>PM extras do regente</span><b>+${f.pmExtra}</b></li>` : ''}
      </ul>
      <h3>Tropas</h3>
      <ul><li><span>${f.totalUnidades} unidade${f.totalUnidades === 1 ? '' : 's'}</span><b>Poder ${dec(f.poderTotal)}</b></li><li><span>Máx. numa aventura</span><b>${f.maxUnidadesAventura}</b></li></ul>
      ${e.eventosAtivos.length ? `<h3>Eventos em andamento</h3><ul class="avisos">${e.eventosAtivos.map((a) => `<li>${esc(a.nome)} (desde o turno ${a.desde})</li>`).join('')}</ul>` : ''}
      <h3>Avisos</h3>
      ${f.avisos.length ? `<ul class="avisos">${f.avisos.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : `<p class="tudo-ok">${ic('check')} Tudo dentro das regras</p>`}
      ${f.info.length ? `<ul class="infos">${f.info.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
    </div>`;
  }

  // ---------- peças de interface ----------
  const campoTexto = (rotulo, caminho, valor, { tipo = 'text', dica = '', area = false, ph = '', min, max, passo } = {}) => `
    <label class="campo"><span>${esc(rotulo)}</span>
      ${area ? `<textarea data-campo="${caminho}" data-foco="${caminho}" placeholder="${esc(ph)}">${esc(valor)}</textarea>`
    : `<input type="${tipo}" data-campo="${caminho}" data-foco="${caminho}" ${tipo === 'number' ? 'data-tipo="num"' : ''} value="${esc(valor)}" placeholder="${esc(ph)}" ${min != null ? `min="${min}"` : ''} ${max != null ? `max="${max}"` : ''} ${passo ? `step="${passo}"` : ''}>`}
      ${dica ? `<small>${dica}</small>` : ''}</label>`;
  const marcar = (rotulo, caminho, valor) => `<label class="check"><input type="checkbox" data-campo="${caminho}" data-tipo="bool" ${valor ? 'checked' : ''}> ${rotulo}</label>`;
  const nota = (tipo, html) => `<div class="nota ${tipo}">${ic(tipo === 'alerta' || tipo === 'pendente' ? 'alerta' : 'info')}<div>${html}</div></div>`;
  const cab = (titulo, texto) => `<header class="passo-cab"><h1>${titulo}</h1>${texto ? `<p>${texto}</p>` : ''}</header>`;
  const passador = (acao, valor, { min = -Infinity, max = Infinity, extra = '' } = {}) => `<span class="passador"><button data-acao="${acao}" data-delta="-1" ${extra} ${valor <= min ? 'disabled' : ''} aria-label="Diminuir">${ic('menos')}</button><output>${esc(valor)}</output><button data-acao="${acao}" data-delta="1" ${extra} ${valor >= max ? 'disabled' : ''} aria-label="Aumentar">${ic('mais')}</button></span>`;
  const fatos = (pares) => `<dl class="fatos">${pares.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

  // ---------- seções ----------
  function secInicio() {
    const ids = Object.keys(banco.dominios);
    const salvos = ids.length ? `<h2 class="secao">Seus domínios</h2><div class="salvos">${ids.map((id) => {
      const d = banco.dominios[id];
      const f = R.calcular(d);
      return `<div class="cartao ${id === banco.atual ? 'atual' : ''}"><div><b>${esc(d.identidade.nome || 'Sem nome')}</b><small>${esc(d.identidade.regente || 'sem regente')} · nível ${f.nivel} · ${esc(f.terreno.nome.toLowerCase())} · ${lo(d.tesouro)}${d.historico.length ? ' · ' + d.historico.length + ' turno(s)' : ''}</small></div>
        <div class="botoes" style="margin:0">${id === banco.atual ? '<span class="tag oficial">aberto</span>' : `<button class="btn peq" data-acao="trocar" data-id="${id}">Abrir</button>`}<button class="btn peq discreto" data-acao="duplicar" data-id="${id}">Duplicar</button><button class="btn peq discreto perigo" data-acao="excluir" data-id="${id}">${ic('lixo')} Excluir</button></div></div>`;
    }).join('')}</div>` : '';
    const cartao = (p) => {
      const esc0 = ui.escolhas[p.id] || (p.escolha ? p.escolha.opcoes[0].valor : '');
      const terr = (ICS().terrenos || {})[((p.estado || {}).terreno || {}).principal || 'planicie'];
      return `<article class="cartao predef">
        ${terr ? `<span class="predef-ic" aria-hidden="true">${icone(terr)}</span>` : ''}
        <div><span class="tag ${p.oficial ? 'oficial' : 'adicao'}">${p.oficial ? 'Oficial' : '[Adição]'}</span> <span class="pag">${esc(p.fonte)}</span></div>
        <h3>${esc(p.nome)}</h3>
        <p>${esc(p.resumo)}</p>
        ${p.escolha ? `<label class="campo" style="margin:4px 0 0"><span>${esc(p.escolha.rotulo)}</span><select data-acao-change="escolha-predef" data-id="${p.id}">${p.escolha.opcoes.map((o) => `<option value="${esc(o.valor)}" ${o.valor === esc0 ? 'selected' : ''}>${esc(o.rotulo)}</option>`).join('')}</select></label>` : ''}
        <div class="botoes"><button class="btn primario peq" data-acao="usar-predef" data-id="${p.id}">${p.id === 'zero' ? 'Começar do zero' : 'Usar este domínio'}</button>${p.textos && p.textos.length ? `<button class="btn discreto peq" data-acao="ler-predef" data-id="${p.id}">Ler no livro</button>` : ''}</div>
      </article>`;
    };
    const oficiais = P.filter((p) => p.oficial);
    const adicoes = P.filter((p) => !p.oficial);
    const blocoMestre = !adicoes.length ? '' : ui.mestre
      ? `<section class="so-mestre aberto" aria-label="Domínios só para o mestre">
          <div class="so-mestre-cab"><h2 class="secao">Domínios das aventuras <small>só para o mestre</small></h2><button class="btn discreto peq" data-acao="esconder-mestre">${ic('olhoFechado')} Esconder de novo</button></div>
          ${nota('adicao', '<b>[Adição]</b>: os livros descrevem estes lugares, mas não dão estatísticas de domínio. Os números são sugestão do app, tirada do texto; combine com a mesa.')}
          <div class="grade-cartoes">${adicoes.map(cartao).join('')}</div></section>`
      : `<section class="so-mestre" aria-label="Domínios só para o mestre">
          <div class="so-mestre-aviso">${ic('olhoFechado')}
            <div><b>Para o mestre apenas.</b> Se for um jogador, por favor, não clicar.
            <p>${adicoes.length} domínios de aventuras do Livro das Buscas e da Dragão Brasil, com estatísticas sugeridas pelo app. Abrir revela segredos da história.</p></div>
            <button class="btn" data-acao="revelar-mestre">Sou o mestre: mostrar</button></div></section>`;
    return cab('Domínios','Escolha um domínio pronto dos livros ou comece um do zero. Depois edite tudo: nome, terreno, corte, construções e tropas. Cada domínio fica salvo neste navegador; use <b>Salvar</b> para levar o arquivo para outro computador.')
      + salvos
      + `<h2 class="secao">Começar um domínio</h2>`
      + `<div class="grade-cartoes">${oficiais.map(cartao).join('')}</div>`
      + blocoMestre
      + `<div class="botoes" style="margin-top:18px"><button class="btn" data-acao="abrir">${ic('abrir')} Abrir um arquivo .json</button></div>`;
  }

  function secVisao() {
    const e = estado;
    const f = ficha;
    if (!G.visao) return cab('Visão do domínio', '') + nota('alerta', 'O desenho do mapa não carregou (js/visao.js).');
    const sel = ui.visaoSel;
    let det = '';
    if (sel === '__corte') {
      const sede = f.mistico ? (ICS().construcoes || {})['torre-de-estudos'] : (ICS().cortes || {})[f.corte.id];
      det = `<div class="visao-det">${medalhaDe(sede, 'var(--tinta)', true)}<div class="visao-det-txt">
        <h3>${f.mistico ? 'Sede do domínio místico' : 'Corte ' + esc(f.corte.nome.toLowerCase())}</h3>
        <p class="meta">${esc(f.corte.efeito)} · manutenção ${lo(f.corte.manutencao)} por turno</p>
        <p>${esc(f.corte.texto)}</p>
        ${f.conselheiros.length ? `<p><b>Conselheiros:</b> ${f.conselheiros.map((c) => esc(c.meta.nome + (c.nome ? ` (${c.nome})` : '') + ', ' + nomePer(c.meta.pericia))).join('; ')}.</p>` : ''}
        <div class="botoes"><button class="btn peq" data-acao="ir" data-secao="corte">Editar corte e povo ${ic('direita')}</button></div></div></div>`;
    } else if (sel) {
      const c = f.construcoes.find((x) => x.uid === sel);
      if (c) {
        det = `<div class="visao-det ${c.problemas.length ? 'com-prob' : ''}">${medalha(c, true)}<div class="visao-det-txt">
          <h3>${esc(c.nome)} ${c.personalizada ? '<span class="tag adicao">própria</span>' : `<span class="tag per">${esc(nomePer(c.pericia))}</span>`}</h3>
          <p class="meta">${c.custo != null && c.custo !== '' ? esc(c.custo) + ' LO · ' : ''}${esc(c.beneficio || 'sem benefício anotado')}</p>
          ${c.problemas.map((p) => `<span class="prob">${esc(p)}</span>`).join('')}${c.notas.map((p) => `<span class="obs">${esc(p)}</span>`).join('')}
          ${c.nota ? `<p class="obs">Nota: ${esc(c.nota)}</p>` : ''}
          ${c.meta ? `<details><summary>Texto do livro</summary>${textoConstrucao(c.meta)}</details>` : ''}
          <div class="botoes"><button class="btn peq" data-acao="ir" data-secao="construcoes">Editar em Construções ${ic('direita')}</button><button class="btn peq discreto perigo" data-acao="tirar-construcao" data-uid="${c.uid}">${ic('x')} Tirar do domínio</button></div></div></div>`;
      }
    }
    if (!det) det = `<p class="dica visao-dica">${ic('info')} Toque numa construção para ver o que ela faz. A sede no centro mostra a corte.</p>`;
    return cab('Visão do domínio', 'O domínio desenhado como um mapa: o terreno ao fundo, a sede no centro e cada construção no bairro da perícia que a ergue. Muralha, paliçada, torres, estradas e rio aparecem quando o domínio os tem.')
      + `<figure class="mapa"><div class="mapa-rolo">${G.visao.svg(f, e, { sel })}</div><figcaption class="v-legenda">${G.visao.legenda(f, e)}<span class="v-leg-nota">${f.construcoesContam} de ${f.maxConstrucoes} construções${f.construcoes.some((c) => c.problemas.length) ? ' · <i class="v-leg-alerta"></i> com pendência' : ''}</span></figcaption></figure>`
      + det;
  }

  function secDominio() {
    const e = estado;
    const f = ficha;
    const id = e.identidade;
    const p = P.find((x) => x.id === e.predefinido);
    return cab('Domínio', 'Nome, regente e o que faz este lugar ser único. Só nome, regente e nível vão para os campos da ficha; o resto vai para o anexo do PDF.')
      + (p && p.id !== 'zero' ? nota(p.oficial ? 'info' : 'adicao', `Começou como <b>${esc(p.nome)}</b> (${esc(p.fonte)})${p.oficial ? '' : ', com estatísticas sugeridas pelo app [Adição]'}. <button class="btn discreto peq" data-acao="ler-predef" data-id="${p.id}">Ler no livro</button>`) : '')
      + `<div class="linha-campos">${campoTexto('Nome do domínio', 'identidade.nome', id.nome, { ph: 'Cartalla, Pico da Neblina, Dois Troncos…' })}${campoTexto('Regente', 'identidade.regente', id.regente)}${campoTexto('Jogador(es)', 'identidade.jogador', id.jogador)}</div>`
      + `<h2 class="secao">Tipo e nível</h2>
        <div class="segmentos" role="group" aria-label="Tipo de domínio"><button data-acao="tipo" data-valor="normal" aria-pressed="${e.tipo !== 'mistico'}">Domínio normal</button><button data-acao="tipo" data-valor="mistico" aria-pressed="${e.tipo === 'mistico'}">Domínio místico</button></div>
        <p class="dica" style="margin-top:8px">${f.mistico ? 'Torre de mago, mosteiro, palácio de folhas… Sem população nem popularidade; rende 1 LO por nível por turno; só construções de Misticismo ou Religião; o regente ganha nível² PM. Exige níveis numa classe conjuradora (LB p. 300–301).' : 'Vilas, cidades e castelos, com fazendas, mercados e oficinas. O nível define impostos e o máximo de construções (LB p. 289).'}</p>
        <div class="botoes">${passador('nivel', f.nivel, { min: 1, max: f.mistico ? Math.max(9, f.nivelMaxDominio) : 7 })}<span class="dica">Nível máximo pelo terreno: <b>${f.nivelMaxDominio}</b>${f.mistico ? '' : ` · ${esc(f.impostos.nome)} · ${esc(f.populacao)}`}</span></div>
        ${f.nivel > f.nivelMaxDominio ? nota('alerta', `O terreno limita este domínio ao nível ${f.nivelMaxDominio}.`) : ''}`
      + `<h2 class="secao">Identidade</h2>
        <div class="linha-campos">${campoTexto('Lema', 'identidade.lema', id.lema)}${campoTexto('Brasão', 'identidade.brasao', id.brasao)}${campoTexto('Gentílico', 'identidade.gentilico', id.gentilico)}</div>
        <div class="linha-campos">${campoTexto('Localização', 'identidade.localizacao', id.localizacao)}${campoTexto('Comunidades', 'identidade.comunidades', id.comunidades)}</div>
        ${campoTexto('Descrição', 'identidade.descricao', id.descricao, { area: true })}`
      + `<h2 class="secao">Domínios e o grupo <small>LB p. 300</small></h2>
        <p class="dica">Por padrão só o regente faz ações e recebe os benefícios das construções. Com o mestre, o grupo pode governar como um conselho: cada construção beneficia um personagem só.</p>
        ${marcar('O grupo governa como um conselho', 'opcoes.grupo', e.opcoes.grupo)}
        ${e.opcoes.grupo ? campoTexto('Membros do conselho', 'membros', e.membros, { ph: 'Nomes dos personagens, separados por vírgula' }) : ''}`
      + `<h2 class="secao">Notas</h2>${campoTexto('Notas livres', 'notas', e.notas, { area: true })}`;
  }

  function secTerreno() {
    const e = estado;
    const f = ficha;
    const t = e.terreno;
    const cartas = M.TERRENOS.map((x) => `<button class="radio-carta com-ic" data-acao="terreno" data-valor="${x.id}" aria-pressed="${t.principal === x.id}">${medalhaDe((ICS().terrenos || {})[x.id], '#6a5420')}<span class="rc-txt"><b>${esc(x.nome)}</b><span>Nível máx. ${x.max}${x.maxRaca ? ` (${x.maxRaca.max} ${x.maxRaca.raca === 'elfo' ? 'para elfos' : 'para anões'})` : ''} · potencial mágico ${x.potencial}</span></span></button>`).join('');
    return cab('Terreno', 'O terreno principal limita o nível do domínio e o potencial mágico, e é pré-requisito de algumas construções (LB p. 289–290, Tabela 8-9).')
      + `<div class="radio-cartas">${cartas}</div>`
      + `<h2 class="secao">Modificadores</h2>
        ${marcar('Rio ou mar (+1 no nível máximo)', 'terreno.agua', t.agua)}
        ${marcar('Elemento místico (+1 no potencial mágico): cemitério de dragões, bosque de fadas…', 'terreno.elementoMistico', t.elementoMistico)}
        ${t.elementoMistico ? campoTexto('Qual elemento místico', 'terreno.elementoDescricao', t.elementoDescricao) : ''}
        <div class="linha-campos" style="max-width:420px"><label class="campo"><span>Raça do regente</span><select data-campo="terreno.racaRegente">${[['', 'Outra'], ['elfo', 'Elfo (floresta vai a 6)'], ['anao', 'Anão (subterrâneo vai a 6)']].map(([v, r]) => `<option value="${v}" ${t.racaRegente === v ? 'selected' : ''}>${r}</option>`).join('')}</select></label></div>`
      + (f.mistico ? `<h2 class="secao">Domínio místico e civilização <small>LB p. 301</small></h2>
        <p class="dica">Se a torre divide a terra com um domínio normal, o nível máximo dela é o potencial mágico menos o nível desse domínio. Domínios élficos não reduzem.</p>
        <div class="linha-campos" style="max-width:520px">${campoTexto('Nível do domínio normal na mesma terra', 'terreno.nivelDominioNormal', t.nivelDominioNormal, { tipo: 'number', min: 0, max: 7 })}</div>
        ${marcar('O domínio normal é élfico', 'terreno.elfico', t.elfico)}` : '')
      + fatos([['Nível máximo', f.nivelMaximo], ['Potencial mágico', f.potencialMagico], ['Máximo deste domínio', f.nivelMaxDominio + (f.mistico ? ' (místico)' : '')]])
      + nota('info', 'Construções que pedem terreno: Madeireira (floresta), Mina (montanha; a tabela também aceita subterrâneo) e Poço de Piche (pântano). Um Povoado Afastado libera uma construção de outro terreno.');
  }

  function secCorte() {
    const e = estado;
    const f = ficha;
    const cortes = M.CORTES.map((c) => `<button class="radio-carta com-ic" data-acao="corte" data-valor="${c.id}" aria-pressed="${e.corte === c.id}">${medalhaDe((ICS().cortes || {})[c.id], 'var(--tinta)')}<span class="rc-txt"><span class="num-grande">${c.manutencao} LO</span><b>${esc(c.nome)}</b><span>${esc(c.efeito)}</span><span style="margin-top:4px;color:var(--tinta-3)">${esc(c.texto)}</span></span></button>`).join('');
    const slots = [];
    for (let i = 0; i < Math.max(f.corte.conselheiros, e.conselheiros.length); i++) {
      const c = e.conselheiros[i] || { id: '', nome: '' };
      const sobra = i >= f.corte.conselheiros;
      slots.push(`<div class="linha-campos" style="align-items:end${sobra ? ';opacity:.6' : ''}">
        <label class="campo"><span>Conselheiro ${i + 1}${sobra ? ' (sem vaga na corte)' : ''}</span><select data-acao-change="conselheiro" data-i="${i}"><option value="">Escolha…</option>${M.CONSELHEIROS.map((x) => `<option value="${x.id}" ${c.id === x.id ? 'selected' : ''}>${esc(x.nome)} (${esc(nomePer(x.pericia))})</option>`).join('')}</select></label>
        ${campoTexto('Nome do NPC', `conselheiros.${i}.nome`, c.nome || '', { ph: 'opcional' })}
        <div class="campo"><button class="btn discreto peq perigo" data-acao="tirar-conselheiro" data-i="${i}">${ic('x')} Tirar</button></div></div>`);
    }
    const pops = M.POPULARIDADE.slice().reverse().map((p) => `<button class="radio-carta" data-acao="pop" data-valor="${p.id}" aria-pressed="${e.popularidade === p.id}" ${f.mistico ? 'disabled' : ''}><b>${esc(p.nome)}</b><span>${esc(p.efeito)}</span></button>`).join('');
    return cab('Corte e povo', 'A corte custa manutenção a cada turno e dá conselheiros; a popularidade mexe em todas as ações de domínio (LB p. 290).')
      + `<h2 class="secao">Corte</h2><div class="radio-cartas">${cortes}</div>`
      + `<h2 class="secao">Conselheiros <small>${f.conselheiros.length} de ${f.corte.conselheiros}</small></h2>
        <p class="dica">Cada conselheiro deixa o regente fazer testes da perícia dele como se fosse treinado, só em ações de domínio. Trocar um conselheiro usa a ação Aumentar Corte (Nobreza CD 20, 0 LO).</p>
        ${f.corte.conselheiros === 0 && !e.conselheiros.length ? nota('info', 'Uma corte inexistente ou pobre não tem conselheiros.') : slots.join('')}`
      + `<h2 class="secao">Popularidade</h2>${f.mistico ? nota('info', 'Domínios místicos não têm população, então não têm popularidade (LB p. 300).') : `<div class="radio-cartas">${pops}</div>${marcar('Revolta em andamento (LB p. 303)', 'revolta', e.revolta)}`}`
      + `<h2 class="secao">Tesouro e Fortificação</h2>
        <div class="linha-campos" style="max-width:640px">${campoTexto('Tesouro (LO)', 'tesouro', e.tesouro, { tipo: 'number', passo: '0.25', dica: '1 LO = 1.000 PP. LO e PP só se convertem pela ação Finanças.' })}${campoTexto('Ajuste manual de Fortificação', 'fortificacaoAjuste', e.fortificacaoAjuste, { tipo: 'number', dica: 'Para algo que o mestre concedeu. As construções já somam sozinhas.' })}</div>`
      + fatos([['Fortificação', ficha.fortificacao], ['Detalhe', esc(ficha.fortificacaoDetalhe.map((x) => `${x.fonte} ${sinal(x.valor)}`).join(' · ') || '—')]]);
  }

  // árvore de construções na ordem da Tabela 8-10
  function arvoreConstrucoes(pericia) {
    const lista = M.CONSTRUCOES.filter((c) => c.pericia === pericia);
    const out = [];
    const visitar = (c, nivel) => { out.push({ c, nivel }); lista.filter((x) => x.pai === c.id).forEach((x) => visitar(x, nivel + 1)); };
    lista.filter((c) => !c.pai || !lista.some((x) => x.id === c.pai)).forEach((c) => visitar(c, 0));
    return out;
  }
  function situacaoCatalogo(meta) {
    const f = ficha;
    const qtd = estado.construcoes.filter((c) => c.id === meta.id).length;
    const falta = meta.req.filter((r) => !f.tem(r));
    const terrenos = f.leitura === 'tabela' && meta.terrenoTabela ? meta.terrenoTabela : meta.terreno;
    const povoadosLivres = estado.construcoes.filter((c) => c.id === 'povoado-afastado').length - f.construcoes.filter((c) => c.notas.some((n) => n.includes('Povoado Afastado'))).length;
    const terrenoRuim = terrenos && !terrenos.includes(f.terreno.id) && povoadosLivres <= 0;
    const misticoRuim = f.mistico && !['misticismo', 'religiao'].includes(meta.pericia);
    if (qtd) return { cls: 'ja', txt: qtd > 1 ? `tem ×${qtd}` : 'já tem', ok: true };
    if (misticoRuim) return { cls: 'nao', txt: 'proibida em místico' };
    if (terrenoRuim) return { cls: 'nao', txt: 'terreno: ' + terrenos.map((x) => TERRENO[x].nome.toLowerCase()).join('/') };
    if (falta.length) return { cls: 'falta', txt: 'falta ' + falta.map((r) => nomeC(r).toLowerCase()).join(', ') };
    return { cls: 'ok', txt: 'disponível', ok: true };
  }
  function textoConstrucao(meta) {
    const tx = T.construcoes[meta.nome];
    if (!tx) return '';
    return `<div class="texto-regra">${md(tx.descricao)}${tx.extra ? md(tx.extra) : ''}<p class="pag">LB p. ${esc(tx.pagina)} · Tabela 8-10: ${esc(nomePer(meta.pericia))}, ${meta.custo} LO, “${esc(meta.beneficio)}”${meta.nomeTabela ? ` (na tabela: ${esc(meta.nomeTabela)})` : ''}</p></div>`;
  }

  function secConstrucoes() {
    const e = estado;
    const f = ficha;
    const minhas = f.construcoes.map((c) => {
      const nomeSel = (campo, valor, opcoes) => `<select data-lista="construcoes" data-uid="${c.uid}" data-prop="${campo}">${opcoes.map(([v, r]) => `<option value="${v}" ${String(valor) === String(v) ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>`;
      const campoL = (rot, prop, valor, tipo = 'text', ph = '') => `<label class="campo"><span>${rot}</span><input type="${tipo}" data-lista="construcoes" data-uid="${c.uid}" data-prop="${prop}" data-foco="c-${c.uid}-${prop}" ${tipo === 'number' ? 'data-tipo="num"' : ''} value="${esc(valor == null ? '' : valor)}" placeholder="${esc(ph)}"></label>`;
      const proprios = c.personalizada ? `<div class="extra-campos">${campoL('Nome', 'nome', c.nome)}<label class="campo"><span>Perícia</span>${nomeSel('pericia', c.pericia, [['', '—'], ...M.PERICIAS.slice(0, 5).map((p) => [p.id, p.nome])])}</label>${campoL('Custo (LO)', 'custo', c.custo, 'number')}${campoL('Benefício', 'beneficio', c.beneficio)}${campoL('Fortificação', 'fortificacao', c.fortificacao, 'number')}${campoL('Renda por turno', 'renda', c.renda, 'text', 'ex.: 1d6')}<label class="check"><input type="checkbox" data-lista="construcoes" data-uid="${c.uid}" data-prop="contaNoLimite" data-tipo="bool" ${c.contaNoLimite ? 'checked' : ''}> Conta no limite de construções</label></div>` : '';
      return `<div class="it ${c.problemas.length ? 'bloqueado' : ''}">
        <div class="it-linha com-med">${medalha(c)}<span class="titulo">${esc(c.nome)} ${c.personalizada ? '<span class="tag adicao">própria</span>' : `<span class="tag per">${esc(nomePer(c.pericia))}</span>`}</span>
          <span class="acoes-it"><span class="meta">${c.custo != null ? c.custo + ' LO' : '—'}</span><button class="btn discreto peq perigo" data-acao="tirar-construcao" data-uid="${c.uid}" aria-label="Tirar ${esc(c.nome)}">${ic('x')}</button></span>
          <span class="meta">${esc(c.beneficio)}</span></div>
        ${c.problemas.length || c.notas.length || c.nota || c.beneficiario ? `<div class="it-obs">${c.beneficiario ? `<span class="obs">Beneficiário: ${esc(c.beneficiario)}</span>` : ''}${c.nota ? `<span class="obs">Nota: ${esc(c.nota)}</span>` : ''}${c.problemas.map((p) => `<span class="prob">${esc(p)}</span>`).join('')}${c.notas.map((p) => `<span class="obs">${esc(p)}</span>`).join('')}</div>` : ''}
        ${proprios}
        <details data-abre="m-${c.uid}" ${ui.abertos.has('m-' + c.uid) ? 'open' : ''}><summary>${c.meta ? 'Nota, texto do livro' : 'Nota'}${e.opcoes.grupo ? ' e beneficiário' : ''}</summary><div class="extra-campos">${e.opcoes.grupo ? campoL('Beneficiário', 'beneficiario', c.beneficiario || '', 'text', 'quem recebe o benefício') : ''}${campoL('Nota', 'nota', c.nota || '', 'text', 'onde fica, quem cuida…')}</div>${c.meta ? textoConstrucao(c.meta) : ''}</details>
      </div>`;
    }).join('');

    const filtroP = ui.filtroPer;
    const busca = ui.busca.trim().toLowerCase();
    const grupos = M.PERICIAS.slice(0, 5).filter((p) => !filtroP || filtroP === p.id).map((p) => {
      const itens = arvoreConstrucoes(p.id).filter(({ c }) => {
        if (busca && !(c.nome + ' ' + c.beneficio + ' ' + (c.desc || '')).toLowerCase().includes(busca)) return false;
        if (ui.soDisponiveis && !situacaoCatalogo(c).ok) return false;
        return true;
      });
      if (!itens.length) return '';
      return `<h3 style="margin:18px 0 6px">${esc(p.nome)} <small>perícia para construir</small></h3><div class="lista-itens">${itens.map(({ c, nivel }) => {
        const s = situacaoCatalogo(c);
        const benef = f.leitura === 'descricao' && c.desc ? c.desc : c.beneficio;
        return `<div class="it recuo-${Math.min(2, nivel)} ${s.cls === 'ja' ? 'tem' : ''} ${s.cls === 'nao' ? 'bloqueado' : ''}"><div class="it-linha com-med">${medalha(c)}<span class="titulo">${esc(c.nome)}</span>
          <span class="acoes-it"><span class="estado-c ${s.cls}">${esc(s.txt)}</span><span class="meta" style="min-width:48px;text-align:right">${c.custo} LO</span><button class="btn peq" data-acao="por-construcao" data-id="${c.id}">${ic('mais')} Pôr</button></span>
          <span class="meta">${esc(benef)}</span></div><details data-abre="k-${c.id}" ${ui.abertos.has('k-' + c.id) ? 'open' : ''}><summary>Texto do livro</summary>${textoConstrucao(c)}</details></div>`;
      }).join('')}</div>`;
    }).join('');

    return cab('Construções', `Máximo de 3 × nível do domínio: <b>${f.construcoesContam} de ${f.maxConstrucoes}</b>. Aqui você monta o domínio livremente (por exemplo, um domínio conquistado). Para construir durante o jogo, com teste e custo, use a ação Construir no Turno de domínio.`)
      + (minhas ? `<div class="lista-itens">${minhas}</div>` : `<div class="cartao" style="color:var(--tinta-2)">Nenhuma construção ainda.</div>`)
      + `<div class="botoes"><button class="btn" data-acao="construcao-propria">${ic('mais')} Construção própria</button><span class="dica">Para algo que o livro ou o mestre criou, como a Fonte da Santa que Chora.</span></div>`
      + `<h2 class="secao">Catálogo <small>Tabela 8-10, LB p. 291–297</small></h2>
        <div class="filtros"><div class="segmentos" role="group" aria-label="Perícia">${[['', 'Todas'], ...M.PERICIAS.slice(0, 5).map((p) => [p.id, p.nome])].map(([v, r]) => `<button data-acao="filtro-per" data-valor="${v}" aria-pressed="${filtroP === v}">${esc(r)}</button>`).join('')}</div>
        <input type="search" data-ui="busca" data-foco="busca-c" value="${esc(ui.busca)}" placeholder="Buscar construção ou benefício">
        <label class="check"><input type="checkbox" data-ui="soDisponiveis" ${ui.soDisponiveis ? 'checked' : ''}> Só as que posso erguer</label></div>`
      + (f.leitura === 'descricao' ? '' : nota('info', 'Leitura das divergências: <b>tabela</b> (mude em Exportar).'))
      + (grupos || '<p class="dica">Nada encontrado.</p>');
  }

  function secTropas() {
    const e = estado;
    const f = ficha;
    const linhas = f.tropas.map((u) => {
      const inp = (prop, valor, tipo = 'text', w = 80) => `<input type="${tipo}" style="width:${w}px;min-height:34px;padding:4px 8px" data-lista="tropas" data-uid="${u.uid}" data-prop="${prop}" data-foco="t-${u.uid}-${prop}" ${tipo === 'number' ? 'data-tipo="num" step="0.25"' : ''} value="${esc(valor == null ? '' : valor)}">`;
      const proprio = !u.meta;
      return `<tr><td>${proprio ? inp('nome', u.nome, 'text', 160) : `<span class="t-nome">${icone((ICS().unidades || {})[u.id], 'ico-t')}<b>${esc(u.nome)}</b></span>${u.temporaria ? ' <span class="tag">até o fim do turno</span>' : ''}${u.nota ? `<br><small class="obs">${esc(u.nota)}</small>` : ''}`}</td>
        <td>${passador('qtd-tropa', u.qtd, { min: 0, extra: `data-uid="${u.uid}"` })}</td>
        <td class="n">${proprio ? inp('manutencao', u.manutencao, 'number', 70) : lo(u.manutencao)}</td>
        <td class="n">${proprio ? inp('poder', u.poder, 'number', 60) : dec(u.poder)}</td>
        <td>${proprio ? inp('desl', u.desl, 'text', 56) : esc(u.desl)}</td><td>${proprio ? inp('defesa', u.defesa, 'number', 56) : esc(u.defesa)}</td><td>${proprio ? inp('dano', u.dano, 'text', 70) : esc(u.dano)}</td>
        <td class="n">${lo(u.manutencaoTotal)}</td><td class="n">${dec(u.poderTotal)}</td>
        <td><button class="btn discreto peq perigo" data-acao="tirar-tropa" data-uid="${u.uid}" aria-label="Tirar">${ic('x')}</button></td></tr>`;
    }).join('');
    const cat = M.UNIDADES.map((u) => {
      const temC = !u.construcao || f.tem(u.construcao);
      return `<button class="radio-carta com-ic" data-acao="por-tropa" data-id="${u.id}">${medalhaDe((ICS().unidades || {})[u.id], 'var(--guerra)')}<span class="rc-txt"><span class="num-grande">${u.poder === 0.5 ? '½' : u.poder}</span><b>${esc(u.nome)}</b><span>${u.construcao ? `Recruta: ${esc(nomeC(u.construcao))} ${temC ? '✓' : '(não tem)'}` : 'Ação Convocar Camponeses'} · custo ${u.custo != null ? u.custo + ' LO' : '—'} · manut. ${lo(u.manutencao)}</span><span>Desl. ${u.desl} · Def. ${u.defesa} · Dano ${u.dano}</span></span></button>`;
    }).join('');
    return cab('Tropas', 'Cada unidade representa dez combatentes. Defendem o domínio (o Poder pesa nas batalhas) e acompanham o regente em aventuras como capangas, até o nível do domínio em unidades, uma cena cada (LB p. 298).')
      + (linhas ? `<div class="rolavel cartao" style="padding:6px 10px"><table class="tabela"><thead><tr><th>Tropa</th><th>Qtd.</th><th class="n">Manut.</th><th class="n">Poder</th><th>Desl.</th><th>Def.</th><th>Dano</th><th class="n">Manut. total</th><th class="n">Poder total</th><th></th></tr></thead><tbody>${linhas}</tbody>
        <tfoot><tr><td class="total">Total</td><td class="total">${f.totalUnidades}</td><td colspan="5"></td><td class="n total">${lo(f.manutTropas)}</td><td class="n total">${dec(f.poderTotal)}</td><td></td></tr></tfoot></table></div>` : '<div class="cartao" style="color:var(--tinta-2)">Nenhuma tropa ainda.</div>')
      + `<h2 class="secao">Pôr tropas <small>Tabela 8-11</small></h2><p class="dica">Aqui você monta as tropas livremente. No jogo, recrutar é a ação Recrutar Tropas do turno, que confere a construção e cobra o custo.</p><div class="radio-cartas">${cat}</div>
        <div class="botoes"><button class="btn" data-acao="tropa-propria">${ic('mais')} Tropa própria</button><span class="dica">O mestre pode criar unidades novas, como fundeiros ou arqueiros élficos.</span></div>`
      + (e.tropas.some((u) => u.temporaria) ? nota('info', 'Camponeses convocados somem no fim do turno de domínio.') : '');
  }

  function secRegente() {
    const e = estado;
    const f = ficha;
    const linhas = M.PERICIAS.map((p) => {
      const s = f.pericias[p.id];
      return `<tr><td><b>${esc(p.nome)}</b> <small class="obs" style="display:inline">${p.atr}</small></td>
        <td><input type="number" data-campo="regente.pericias.${p.id}.bonus" data-tipo="num" data-foco="per-${p.id}" value="${esc(s.base)}"></td>
        <td><input type="checkbox" data-campo="regente.pericias.${p.id}.treinada" data-tipo="bool" ${s.treinada ? 'checked' : ''} aria-label="Treinado em ${esc(p.nome)}"></td>
        <td>${s.conselheiro ? `${esc(s.conselheiro)}${s.extra ? ` <b>+${s.extra}</b>` : ' (já treinado)'}` : '—'}</td>
        <td class="n total">${sinal(s.total)}</td><td class="n">${sinal(s.total + f.modAcoes)}</td></tr>`;
    }).join('');
    const acoes = f.acoes.map((a) => {
      let teste = 'Sem teste';
      if (a.pericia === 'construcao') teste = 'Perícia da construção';
      else if (a.pericia === 'evento') teste = 'Perícia do evento';
      else if (a.pericia) teste = `${nomePer(a.pericia)} <b>${sinal(a.bonus)}</b>`;
      return `<tr ${a.disponivel ? '' : 'style="opacity:.5"'}><td><b>${esc(a.nome)}</b> <span class="pag">p. ${a.pagina}</span></td><td>${teste}</td><td class="n">${a.cdValor != null ? a.cdValor : '—'}</td><td>${esc(a.custoTexto)}</td><td>${esc(a.efeito)}${a.disponivel ? '' : ' <i>(precisa de Caravançará)</i>'}</td></tr>`;
    }).join('');
    return cab('Regente e ações', 'Copie da ficha do regente o bônus total de cada perícia. O app soma o treino que um conselheiro dá (se o regente não for treinado) e os modificadores de corte e popularidade.')
      + `<div class="linha-campos" style="max-width:560px">${campoTexto('Nível do regente', 'regente.nivel', e.regente.nivel, { tipo: 'number', min: 1, max: 20, dica: `Treino nesse nível: +${f.treino} (LB p. 75)` })}${campoTexto('Dinheiro pessoal (PP)', 'regente.pp', e.regente.pp, { tipo: 'number', dica: 'Usado pela ação Finanças.' })}</div>`
      + `<div class="cartao rolavel" style="padding:6px 10px"><table class="tabela"><thead><tr><th>Perícia</th><th>Na ficha</th><th>Treinado</th><th>Conselheiro</th><th class="n">Total</th><th class="n">Em ações</th></tr></thead><tbody>${linhas}</tbody></table></div>`
      + `<p class="dica">Em ações de domínio: ${f.modDetalhe.length ? f.modDetalhe.map((x) => `${esc(x.fonte)} ${sinal(x.valor)}`).join(' · ') : 'sem modificadores de corte e popularidade'}. Ações por turno: <b>${f.acoesPorTurno}</b> (contam como a ação de interlúdio do regente).</p>`
      + `<h2 class="secao">Ações de domínio <small>LB p. 299–300</small></h2><div class="cartao rolavel" style="padding:6px 10px"><table class="tabela"><thead><tr><th>Ação</th><th>Teste</th><th class="n">CD</th><th>Custo</th><th>Efeito</th></tr></thead><tbody>${acoes}</tbody></table></div>`
      + nota('info', 'Ações com teste e gasto pagam o gasto mesmo se falharem. Governar só pode ser feito uma vez por turno. Outros personagens podem ajudar ou fazer ações próprias, a critério do mestre, gastando a ação de interlúdio deles (LB p. 300).');
  }

  // ---------- turno de domínio ----------
  const CONSEQ = {
    'ataque-de-dragao': [{ rotulo: 'Aplicar: –1 nível, –1 construção aleatória, –1d6 unidades', fn: (e) => { const r = R.rolar('1d6'); return [R.mudarNivel(e, -1), R.removerConstrucaoAleatoria(e), `1d6 unidades: ${r.texto} = ${r.total}. ${R.perderUnidades(e, r.total)}`]; } }],
    peste: [{ rotulo: 'Aplicar: popularidade –1 e –(1d3+1) unidades', fn: (e) => { const r = R.rolar('1d3+1'); return [R.mudarPopularidade(e, -1), `1d3+1 unidades: ${r.texto} = ${r.total}. ${R.perderUnidades(e, r.total)}`]; } }],
    levante: [{ rotulo: 'Aplicar: popularidade –2', fn: (e) => [R.mudarPopularidade(e, -2)] }],
    monstro: [{ rotulo: 'Falhou ou não agiu: popularidade –1 e –1 construção aleatória', fn: (e) => [R.mudarPopularidade(e, -1), R.removerConstrucaoAleatoria(e)] }],
    intriga: [{ rotulo: 'Falhou ou não agiu: corte –1 e popularidade –1', fn: (e) => [R.mudarCorte(e, -1), R.mudarPopularidade(e, -1)] }],
    'questao-de-justica': [{ rotulo: 'Falhou ou não agiu: popularidade –2', fn: (e) => [R.mudarPopularidade(e, -2)] }],
    'questao-comercial': [{ rotulo: 'Falhou ou não agiu: ganhos –2d6 LO neste turno', fn: (e) => { const r = R.rolar('2d6'); e.tesouro = (Number(e.tesouro) || 0) - r.total; return [`2d6: ${r.texto} = ${r.total} LO a menos no tesouro.`]; } }],
    'questao-diplomatica': [{ rotulo: 'Aceitar tributo de 2d6 LO', fn: (e) => { const r = R.rolar('2d6'); e.tesouro = (Number(e.tesouro) || 0) - r.total; return [`Tributo pago: ${r.texto} = ${r.total} LO.`]; } }],
    corrupcao: [{ rotulo: 'Registrar: –1d6 LO por turno até resolver', fn: (e) => [ativarEvento(e, 'corrupcao')] }],
    bandidos: [{ rotulo: 'Registrar: popularidade –1 no fim de cada turno até vencê-los', fn: (e) => [ativarEvento(e, 'bandidos')] }],
  };
  function ativarEvento(e, id) {
    if (e.eventosAtivos.some((a) => a.id === id)) return 'Já estava registrado.';
    const ev = M.EVENTOS.find((x) => x.id === id);
    e.eventosAtivos.push({ id, nome: ev.nome, desde: e.turno ? e.turno.numero : (e.historico.length + 1) });
    return `${ev.nome}: registrado como evento em andamento.`;
  }
  function aplicarSub(e, ev, n) {
    const t = e.turno;
    if (ev.id === 'fenomeno-natural') {
      if (n === 1) return [R.mudarNivel(e, -1)];
      if (n <= 3) return [R.removerConstrucaoAleatoria(e)];
      t.ajustesRenda.push({ fonte: 'Fenômeno natural', dados: '1d6', sinal: -1 });
      return ['Os ganhos deste turno terão –1d6 LO (entra na etapa de impostos).'];
    }
    if (ev.id === 'fenomeno-magico') {
      if (n === 1) { t.semAcoes = true; return ['Nenhuma ação de domínio neste turno.']; }
      const v = n <= 3 ? -5 : -2;
      t.modAcoes += v;
      return [`${sinal(v)} nas ações de domínio neste turno.`];
    }
    if (ev.id === 'regalia') {
      if (n <= 2) { t.ajustesRenda.push({ fonte: 'Regalia', dados: '1d6', sinal: 1 }); return ['+1d6 LO nos ganhos deste turno (entra na etapa de impostos).']; }
      if (n <= 4) { t.modAcoes += 2; return ['+2 nas ações de domínio neste turno.']; }
      return [R.mudarPopularidade(e, 1)];
    }
    return [];
  }
  const logT = (msgs) => { const arr = Array.isArray(msgs) ? msgs : [msgs]; if (estado.turno) estado.turno.log.push(...arr.filter(Boolean)); };

  function iniciarTurno() {
    const e = estado;
    const copia = JSON.parse(JSON.stringify({ ...e, turno: null }));
    e.turno = { numero: e.historico.length + 1, nivelInicio: R.calcular(e).nivel, data: '', etapa: 1, evento: null, modAcoes: 0, semAcoes: false, corteNaoPaga: false, ajustesRenda: [], impostos: null, acoes: [], governou: false, log: [], copia };
  }

  function secTurno() {
    const e = estado;
    const f = ficha;
    if (!e.turno) {
      return cab('Turno de domínio', 'Acontece no fim de cada aventura, se o grupo tiver um regente, ou no meio dela, se passar pelo menos uma estação (LB p. 299). Três etapas: eventos, impostos e ações.')
        + fatos([['Próximo turno', e.historico.length + 1], ['Eventos', f.nivel >= 3 ? `1d%${f.modEventos ? ' ' + f.modEventos + '%' : ''}${f.aqueduto ? ', rola duas vezes' : ''}` : 'só do nível 3 em diante'], ['Impostos', f.mistico ? `${f.nivel} LO (místico)` : esc(`${f.impostos.baixos} / ${f.impostos.medios} / ${f.impostos.altos}`)], ['Manutenção', lo(f.manutencao)], ['Ações', f.acoesPorTurno]])
        + (e.eventosAtivos.length ? nota('pendente', 'Eventos em andamento: ' + e.eventosAtivos.map((a) => esc(a.nome)).join(', ') + '.') : '')
        + `<div class="botoes"><button class="btn primario" data-acao="iniciar-turno">${ic('ampulheta')} Começar o turno ${e.historico.length + 1}</button></div>`
        + ferramentas();
    }
    const t = e.turno;
    const etapas = [['Eventos', 1], ['Impostos', 2], ['Ações', 3]].map(([n, k]) => `<button data-acao="etapa" data-valor="${k}" ${t.etapa === k ? 'aria-current="step"' : ''} class="${t.etapa > k ? 'feita' : ''}"><i>${t.etapa > k ? '✓' : k}</i>${n}</button>`).join('');
    let corpoEtapa = '';
    if (t.etapa === 1) corpoEtapa = etapaEventos();
    else if (t.etapa === 2) corpoEtapa = etapaImpostos();
    else corpoEtapa = etapaAcoes();
    return cab(`Turno de domínio ${t.numero}`, '')
      + `<div class="linha-campos" style="max-width:520px">${campoTexto('Quando (opcional)', 'turno.data', t.data, { ph: 'ex.: depois de "Em Pele de Lobo", outono' })}</div>`
      + `<nav class="etapas" aria-label="Etapas do turno">${etapas}</nav>`
      + corpoEtapa
      + (t.log.length ? `<h2 class="secao">Registro deste turno</h2><ol class="log">${t.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ol>` : '')
      + `<div class="botoes" style="margin-top:20px"><button class="btn primario" data-acao="finalizar-turno">${ic('check')} Encerrar o turno</button><button class="btn discreto perigo" data-acao="cancelar-turno">Desfazer o turno inteiro</button></div>`
      + ferramentas();
  }

  function etapaEventos() {
    const e = estado;
    const f = ficha;
    const t = e.turno;
    // o domínio pode perder nível no meio da etapa (batalha, dragão): vale o nível do começo do turno
    if ((t.nivelInicio || f.nivel) < 3) {
      return nota('info', 'Domínios de nível 1 e 2 são pequenos e pacatos demais para eventos aleatórios (LB p. 299).') + `<div class="botoes"><button class="btn primario" data-acao="etapa" data-valor="2">Ir para impostos ${ic('direita')}</button></div>`;
    }
    let html = `<h2 class="secao">Etapa 1: eventos <small>Tabela 8-13, LB p. 303</small></h2>`;
    if (!t.evento) {
      html += `<p class="dica">Role 1d%${f.modEventos ? ` com ${f.modEventos}% (${f.construcoes.filter((c) => c.id === 'madeireira' || c.id === 'mina').map((c) => c.nome).join(', ')})` : ''}${f.aqueduto ? '. O Aqueduto rola duas vezes e você escolhe' : ''}. Ou escolha o evento que o mestre definiu.</p>
        <div class="botoes"><button class="btn primario" data-acao="rolar-evento">${ic('dado')} Rolar 1d%</button>
        <select data-acao-change="evento-manual" style="width:auto"><option value="">Escolher evento…</option>${M.EVENTOS.map((ev) => `<option value="${ev.id}">${ev.de}–${ev.ate} ${esc(ev.nome)}</option>`).join('')}</select></div>`;
      return html;
    }
    const ev = t.evento;
    if (ev.rolagens && !ev.id) {
      html += ev.rolagens.map((r, i) => {
        const x = eventoPorRolagem(r.total);
        return `<div class="rolagem-res"><span class="valor">${r.total}</span><span><b>${esc(x.nome)}</b><br><span class="detalhe-r">d% ${r.bruto}${f.modEventos ? ` ${f.modEventos}` : ''}</span></span><button class="btn peq" data-acao="escolher-evento" data-i="${i}">Ficar com este</button></div>`;
      }).join('');
      return html;
    }
    const meta = M.EVENTOS.find((x) => x.id === ev.id);
    const tx = T.eventos[meta.nome];
    html += `<div class="rolagem-res">${ev.valor != null ? `<span class="valor">${ev.valor}</span>` : ''}<span><b style="font-size:19px">${esc(meta.nome)}</b><br><span class="detalhe-r">${esc(meta.resumo)}</span></span></div>`;
    if (tx) html += `<details class="cartao" style="padding:10px 14px"><summary style="cursor:pointer;color:var(--ouro-escuro)">Texto do livro (p. ${esc(tx.pagina)})</summary><div class="texto-regra" style="margin-top:6px">${md(tx.texto)}</div></details>`;
    if (meta.sub) {
      if (ev.sub == null) html += `<div class="botoes"><button class="btn primario" data-acao="rolar-sub">${ic('dado')} Rolar 1d6</button>${[1, 2, 3, 4, 5, 6].map((n) => `<button class="btn peq discreto" data-acao="sub-manual" data-valor="${n}">${n}</button>`).join('')}</div>`;
      else {
        const s = meta.sub.find((x) => ev.sub >= x.de && ev.sub <= x.ate);
        html += `<div class="rolagem-res"><span class="valor">${ev.sub}</span><span>${esc(s.texto)}</span>${ev.subAplicado ? '<span class="sucesso">aplicado</span>' : `<button class="btn peq primario" data-acao="aplicar-sub">Aplicar</button>`}</div>`;
      }
    }
    (CONSEQ[meta.id] || []).forEach((c, i) => {
      html += `<div class="botoes"><button class="btn" data-acao="conseq" data-i="${i}" ${ev.conseqFeitas && ev.conseqFeitas.includes(i) ? 'disabled' : ''}>${esc(c.rotulo)}</button></div>`;
    });
    if (meta.pericias.length) html += nota('info', `Para resolver: gaste uma ação de domínio na etapa 3 (Resolver evento) com ${meta.pericias.map(nomePer).join(' ou ')}, CD ${25 + f.nivel}. Se falhar ou não fizer nada, aplique a consequência acima.`);
    if (meta.batalha && meta.id === 'bandidos') html += nota('info', 'Para derrotar os bandidos, gaste uma ação de domínio na etapa 3 (Resolver evento → Bandidos) e vença a batalha. Enquanto isso, registre-os acima: a popularidade cai 1 no fim de cada turno.');
    else if (meta.batalha) html += painelBatalha(meta);
    html += `<div class="botoes"><button class="btn primario" data-acao="etapa" data-valor="2">Ir para impostos ${ic('direita')}</button><button class="btn discreto" data-acao="limpar-evento">Trocar o evento</button></div>`;
    return html;
  }
  function eventoPorRolagem(v) {
    const x = Math.max(1, Math.min(100, v));
    return M.EVENTOS.find((ev) => x >= ev.de && x <= ev.ate);
  }

  function batalhaDe(chave) {
    const t = estado.turno;
    return chave === 'bandidos' ? t.batalhaBandidos : t.evento && t.evento.batalha;
  }
  function painelBatalha(meta, chave = 'evento') {
    const e = estado;
    const f = ficha;
    const t = e.turno;
    const ehAcao = chave === 'bandidos';
    let b = batalhaDe(chave);
    if (!b) {
      // Bandidos: é uma ação de domínio do regente (conselheiro e modificadores de ação contam) e ele ataca, então a Fortificação não entra
      const guerra = ehAcao ? f.pericias.guerra.total + f.modAcoes + t.modAcoes + (t.corteNaoPaga ? -5 : 0) : f.pericias.guerra.base;
      b = { poderInimigo: '', guerraInimigo: '', guerra, poder: f.poderTotal, fortificacao: ehAcao ? 0 : f.fortificacao, aliados: { iniciante: 0, veterano: 0, campeao: 0, lenda: 0 }, d20r: '', d20i: '', resultado: null };
      if (ehAcao) t.batalhaBandidos = b; else t.evento.batalha = b;
    }
    const poderAliados = M.PODER_PATAMAR.reduce((s, p) => s + (Number(b.aliados[p.id]) || 0) * p.poder, 0);
    const nosso = (Number(b.poder) || 0) + poderAliados;
    const deles = Number(b.poderInimigo) || 0;
    const dif = nosso - deles;
    const bonusR = (Number(b.guerra) || 0) + (Number(b.fortificacao) || 0) + Math.max(0, dif);
    const bonusI = (Number(b.guerraInimigo) || 0) + Math.max(0, -dif);
    const inp = (prop, valor) => `<input type="number" data-batalha="${prop}" data-chave="${chave}" data-foco="bat-${chave}-${prop}" value="${esc(valor)}">`;
    let res = '';
    if (b.resultado) {
      const r = b.resultado;
      res = `<div class="rolagem-res"><span class="valor">${r.totalR}</span><span>contra</span><span class="valor">${r.totalI}</span><span><b class="${r.vence ? 'sucesso' : 'falha'}">${esc(r.texto)}</b></span>${r.aplicado ? '<span class="sucesso">aplicado</span>' : r.empate ? '' : `<button class="btn peq primario" data-acao="aplicar-batalha" data-chave="${chave}">Aplicar consequências</button>`}</div>`;
    }
    return `<div class="cartao"><h3>${ic('espadas')} ${ehAcao ? 'Ação: enfrentar os bandidos' : 'Batalha'} <span class="pag">LB p. 303</span></h3>
      <p class="dica">${ehAcao ? 'Enfrentar os bandidos gasta uma ação de domínio: teste oposto de Guerra, com o treino do conselheiro e os modificadores de ação. A Fortificação defende o domínio de ataques; aqui é o regente quem ataca, então ela começa em 0 (o mestre pode mudar).' : 'Teste oposto de Guerra entre o regente e o líder inimigo. Quem tem mais Poder soma a diferença; o regente soma a Fortificação.'} Empate: vence o maior bônus (LB p. 178).</p>
      <div class="bat-grade">
        <fieldset class="bat-col"><legend>Inimigo</legend>
          <label class="campo"><span>Poder <small>(${esc(meta.batalha.poder.replace('nivel', 'nível').replace('×', ' × '))})</small></span><span class="com-dado">${inp('poderInimigo', b.poderInimigo)}<button class="btn peq" data-acao="rolar-batalha" data-valor="poder" data-chave="${chave}" aria-label="Rolar o Poder inimigo">${ic('dado')}</button></span></label>
          <label class="campo"><span>Guerra do líder <small>(${esc(meta.batalha.guerra)})</small></span><span class="com-dado">${inp('guerraInimigo', b.guerraInimigo)}<button class="btn peq" data-acao="rolar-batalha" data-valor="guerra" data-chave="${chave}" aria-label="Rolar a Guerra do líder">${ic('dado')}</button></span></label>
        </fieldset>
        <fieldset class="bat-col"><legend>Regente</legend>
          <label class="campo"><span>Guerra <small>${ehAcao ? '(com conselheiro e mods. de ação)' : '(sem conselheiro: não é ação)'}</small></span>${inp('guerra', b.guerra)}</label>
          <div class="linha-campos dupla"><label class="campo"><span>Poder das tropas</span>${inp('poder', b.poder)}</label><label class="campo"><span>Fortificação</span>${inp('fortificacao', b.fortificacao)}</label></div>
        </fieldset>
        <fieldset class="bat-col"><legend>Aliados <small>Poder por patamar</small></legend>
          <div class="linha-campos dupla">${M.PODER_PATAMAR.map((p) => `<label class="campo"><span>${esc(p.nome.split(' (')[0])} <small>(+${p.poder})</small></span><input type="number" min="0" data-batalha="aliados.${p.id}" data-chave="${chave}" data-foco="bat-${chave}-al-${p.id}" value="${esc(b.aliados[p.id])}"></label>`).join('')}</div>
        </fieldset>
      </div>
      <div class="acao-resumo"><span>Poder: <b>${dec(nosso)}</b> contra <b>${dec(deles)}</b></span><span>Regente: <b>${sinal(bonusR)}</b></span><span>Inimigo: <b>${sinal(bonusI)}</b></span></div>
      <div class="botoes bat-rolar"><label class="campo"><span>d20 do regente <small>vazio = rolar</small></span>${inp('d20r', b.d20r)}</label><label class="campo"><span>d20 do inimigo</span>${inp('d20i', b.d20i)}</label><button class="btn primario" data-acao="lutar" data-chave="${chave}" data-br="${bonusR}" data-bi="${bonusI}">${ic('dado')} ${ehAcao ? 'Atacar os bandidos (gasta a ação)' : 'Resolver a batalha'}</button></div>
      ${res}</div>`;
  }

  function etapaImpostos() {
    const e = estado;
    const f = ficha;
    const t = e.turno;
    let html = `<h2 class="secao">Etapa 2: impostos <small>Tabela 8-12, LB p. 299</small></h2>`;
    const imp = t.impostos;
    if (!imp || !imp.itens) {
      const tipo = ui.impostosTipo;
      html += f.mistico ? nota('info', `Domínio místico: rende ${f.nivel} LO por turno, sem impostos (LB p. 300).`)
        : `<div class="segmentos" role="group" aria-label="Impostos">${[['baixos', 'Baixos (popularidade +1)'], ['medios', 'Médios'], ['altos', 'Altos (popularidade –1)']].map(([v, r]) => `<button data-acao="impostos-tipo" data-valor="${v}" aria-pressed="${tipo === v}">${r}</button>`).join('')}</div>
          <p class="dica" style="margin-top:8px">Nível ${f.nivel}: baixos ${esc(f.impostos.baixos)}, médios ${esc(f.impostos.medios)}, altos ${esc(f.impostos.altos)} LO.${e.revolta ? ' <b>Revolta: impostos 0 LO.</b>' : ''}</p>`;
      const extras = [];
      f.rendas.filter((r) => !r.sempre).forEach((r) => extras.push(`${r.fonte}: ${r.dados}`));
      t.ajustesRenda.forEach((a) => extras.push(`${a.fonte}: ${a.sinal > 0 ? '+' : '–'}${a.dados}`));
      if (e.eventosAtivos.some((a) => a.id === 'corrupcao')) extras.push('Corrupção: –1d6');
      if (e.caravana && e.caravana.turno !== t.numero) extras.push(`Caravana de ${e.caravana.dados} dado(s) volta (Nobreza CD ${20 + e.caravana.dados})`);
      if (extras.length) html += `<p class="dica">Também entram: ${esc(extras.join(' · '))}.</p>`;
      html += `<div class="botoes"><button class="btn primario" data-acao="rolar-impostos">${ic('dado')} Rolar os ganhos</button></div>`;
      return html;
    }
    const total = imp.itens.reduce((s, it) => s + (Number(it.total) || 0), 0);
    html += `<p class="dica">Confira as rolagens; dá para corrigir qualquer valor antes de aplicar.</p>
      <div class="cartao rolavel" style="padding:6px 10px"><table class="tabela"><thead><tr><th>Fonte</th><th>Dados</th><th>Rolagem</th><th class="n">LO</th></tr></thead><tbody>
      ${imp.itens.map((it, i) => `<tr><td>${esc(it.fonte)}</td><td>${esc(it.dados)}</td><td><small class="obs">${esc(it.texto)}</small></td><td class="n"><input type="number" step="0.25" data-imposto="${i}" data-foco="imp-${i}" value="${esc(it.total)}" ${imp.aplicado ? 'disabled' : ''}></td></tr>`).join('')}
      </tbody><tfoot><tr><td class="total" colspan="3">Ganhos</td><td class="n total">${lo(total)}</td></tr>
      <tr><td colspan="3">Manutenção da corte</td><td class="n">–${lo(f.manutCorte)}</td></tr>
      <tr><td colspan="3">Manutenção das tropas</td><td class="n">–${lo(f.manutTropas)}</td></tr>
      <tr><td class="total" colspan="3">Saldo do turno</td><td class="n total">${lo(total - f.manutencao)}</td></tr></tfoot></table></div>`;
    if (imp.aplicado) html += nota('ok', 'Impostos aplicados ao tesouro.') + `<div class="botoes"><button class="btn primario" data-acao="etapa" data-valor="3">Ir para ações ${ic('direita')}</button></div>`;
    else html += `<p class="dica">Ao aplicar: os ganhos entram no tesouro; paga-se a corte (se faltar, a corte cai uma categoria e há –5 nas ações deste turno) e cada unidade (a que não for paga é perdida); ${imp.tipo === 'baixos' ? 'popularidade +1' : imp.tipo === 'altos' ? 'popularidade –1' : 'popularidade sem mudança'}.</p>
      <div class="botoes"><button class="btn primario" data-acao="aplicar-impostos">${ic('check')} Aplicar ao tesouro</button><button class="btn discreto" data-acao="rerolar-impostos">Rolar de novo</button></div>`;
    return html;
  }

  function bonusAcao(per, extra) {
    const f = ficha;
    const t = estado.turno;
    const base = per && f.pericias[per] ? f.pericias[per].total : 0;
    return base + f.modAcoes + (t ? t.modAcoes + (t.corteNaoPaga ? -5 : 0) : 0) + (extra || 0) + (Number(ui.acao.outros) || 0);
  }

  function etapaAcoes() {
    const e = estado;
    const f = ficha;
    const t = e.turno;
    const usadas = t.acoes.length;
    const limite = t.semAcoes ? 0 : f.acoesPorTurno;
    const a = ui.acao;
    let html = `<h2 class="secao">Etapa 3: ações <small>${usadas} de ${limite}</small></h2>`;
    const mods = [];
    if (f.modAcoes) mods.push(`corte e popularidade ${sinal(f.modAcoes)}`);
    if (t.modAcoes) mods.push(`eventos ${sinal(t.modAcoes)}`);
    if (t.corteNaoPaga) mods.push('corte não paga –5');
    html += `<p class="dica">${t.semAcoes ? '<b>Sem ações neste turno (fenômeno mágico).</b> ' : ''}Modificadores em todas as ações: ${mods.length ? esc(mods.join(', ')) : 'nenhum'}.</p>`;
    if (t.acoes.length) html += `<ol class="log">${t.acoes.map((x) => `<li>${esc(x.resumo)}</li>`).join('')}</ol>`;
    if (usadas >= limite) return html + nota('info', 'As ações deste turno acabaram. Encerre o turno.');

    const tipos = [...M.ACOES.filter((x) => (x.id !== 'caravana' || f.tem('caravancara')) && !(f.mistico && x.id === 'convocar-camponeses')), { id: 'outra', nome: 'Outra ação (livre)' }];
    let params = '';
    let per = null;
    let cd = null;
    let extra = 0;
    let custo = '';
    let batalhaAcao = null;
    const sel = (nome, opcoes, valor) => `<select data-ui-acao="${nome}">${opcoes.map(([v, r]) => `<option value="${esc(v)}" ${String(valor) === String(v) ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>`;
    const num = (nome, valor, min, max) => `<input type="number" data-ui-acao="${nome}" data-foco="acao-${nome}" value="${esc(valor)}" ${min != null ? `min="${min}"` : ''} ${max != null ? `max="${max}"` : ''}>`;
    switch (a.tipo) {
      case 'construir': {
        const opcoes = [['', 'Escolha a construção…'], ...M.CONSTRUCOES.slice().sort((x, y) => x.nome.localeCompare(y.nome, 'pt')).map((c) => { const s = situacaoCatalogo(c); return [c.id, `${c.nome} · ${c.custo} LO · ${nomePer(c.pericia)} · ${s.txt}`]; })];
        params = `<label class="campo"><span>Construção</span>${sel('construcao', opcoes, a.construcao)}</label>`;
        const m = CONSTRUCAO[a.construcao];
        if (m) { per = m.pericia; cd = 20 + f.nivel; custo = m.custo + ' LO'; }
        break;
      }
      case 'governar': per = 'nobreza'; cd = 20 + 2 * (f.nivel + 1); custo = `${5 * (f.nivel + 1)} LO`; extra = f.tem('banhos-publicos') ? 5 : 0; break;
      case 'aumentar-corte': {
        per = 'nobreza'; cd = 20;
        params = `<label class="campo"><span>O que fazer</span>${sel('modoCorte', [['aumentar', 'Aumentar a corte (1 LO)'], ['trocar', 'Trocar um conselheiro (0 LO)'], ['diminuir', 'Diminuir a corte (0 LO)']], a.modoCorte)}</label>`;
        if (a.modoCorte === 'trocar' && !f.corte.conselheiros) params += nota('info', 'Uma corte inexistente ou pobre não tem conselheiros para trocar (LB p. 290).');
        else if (a.modoCorte === 'trocar') params += `<label class="campo"><span>Vaga</span>${sel('slot', Array.from({ length: f.corte.conselheiros }, (_, i) => [i, `Conselheiro ${i + 1}: ${e.conselheiros[i] && CONSELHEIRO[e.conselheiros[i].id] ? CONSELHEIRO[e.conselheiros[i].id].nome : 'vazio'}`]), a.slot)}</label><label class="campo"><span>Novo conselheiro</span>${sel('conselheiro', M.CONSELHEIROS.map((c) => [c.id, `${c.nome} (${nomePer(c.pericia)})`]), a.conselheiro)}</label>`;
        custo = a.modoCorte === 'aumentar' ? '1 LO' : '0 LO';
        break;
      }
      case 'festival': per = 'atuacao'; cd = 20 + f.nivel; custo = '1 LO'; break;
      case 'extorquir': per = 'intimidacao'; cd = 20 + f.nivel; custo = '—'; break;
      case 'financas':
        per = 'nobreza'; cd = 20; custo = '—';
        params = `<label class="campo"><span>Direção</span>${sel('financas', [['pp-lo', 'PP pessoais → LO do domínio'], ['lo-pp', 'LO do domínio → PP pessoais']], a.financas)}</label><label class="campo"><span>Quantos LO</span>${num('quantia', a.quantia, 1)}</label>`;
        break;
      case 'convocar-camponeses': custo = '1 LO'; break;
      case 'recrutar-tropas': {
        const u = UNIDADE[a.unidade];
        params = `<label class="campo"><span>Unidade</span>${sel('unidade', M.UNIDADES.filter((x) => x.construcao).map((x) => [x.id, `${x.nome} · ${x.custo} LO · ${f.tem(x.construcao) ? 'tem ' + nomeC(x.construcao) : 'falta ' + nomeC(x.construcao)}`]), a.unidade)}</label><label class="campo"><span>Quantas (máx. ${f.nivel})</span>${num('qtd', a.qtd, 1, f.nivel)}</label>`;
        custo = u ? `${(u.custo || 0) * (Number(a.qtd) || 0)} LO` : '';
        break;
      }
      case 'resolver-evento': {
        const evs = [];
        const resolvivel = (id) => { const m = M.EVENTOS.find((x) => x.id === id); return m && (m.pericias.length || m.id === 'bandidos'); };
        if (t.evento && t.evento.id && !t.evento.resolvido && resolvivel(t.evento.id)) evs.push([t.evento.id, M.EVENTOS.find((x) => x.id === t.evento.id).nome + ' (deste turno)']);
        e.eventosAtivos.forEach((x) => { if (!evs.some((y) => y[0] === x.id) && resolvivel(x.id)) evs.push([x.id, x.nome + ' (em andamento)']); });
        const alvo = evs.find((x) => x[0] === a.evento) ? a.evento : (evs[0] || [''])[0];
        const meta = M.EVENTOS.find((x) => x.id === alvo);
        const pers = meta ? meta.pericias : [];
        per = pers.includes(a.pericia) ? a.pericia : pers[0] || null;
        params = evs.length ? `<label class="campo"><span>Evento</span>${sel('evento', evs, alvo)}</label>${pers.length ? `<label class="campo"><span>Perícia</span>${sel('pericia', pers.map((p) => [p, nomePer(p)]), per)}</label>` : ''}` : nota('info', 'Nenhum evento para resolver.');
        if (meta && meta.id === 'bandidos') batalhaAcao = meta;
        cd = 25 + f.nivel; custo = '—';
        break;
      }
      case 'caravana':
        params = `<label class="campo"><span>Dados de 1d4 LO (máx. ${f.nivel})</span>${num('dados', a.dados, 1, f.nivel)}</label>`;
        custo = `${a.dados}d4 LO`;
        break;
      case 'outra':
        params = `<label class="campo" style="grid-column:1/-1"><span>Descrição</span><input type="text" data-ui-acao="texto" data-foco="acao-texto" value="${esc(a.texto)}" placeholder="ex.: Ana ajuda no festival (+2), ação pedida pelo mestre…"></label>`;
        break;
      default: break;
    }
    const bonus = per ? bonusAcao(per, extra) : null;
    html += `<div class="cartao"><div class="acao-form">
      <label class="campo"><span>Ação</span>${sel('tipo', tipos.map((x) => [x.id, x.nome]), a.tipo)}</label>${params}
      ${per ? `<label class="campo"><span>Outros modificadores</span>${num('outros', a.outros)}<small>Ajuda de outro personagem, bônus do mestre…</small></label><label class="campo"><span>d20 (vazio = rolar)</span>${num('d20', a.d20, 1, 20)}</label>` : ''}
    </div>
    <div class="acao-resumo">${per ? `<span>Teste: <b>${esc(nomePer(per))} ${sinal(bonus)}</b></span><span>CD <b>${cd}</b></span>` : batalhaAcao ? '<span>Teste: <b>batalha de Guerra</b>, logo abaixo</span>' : a.tipo !== 'outra' ? '<span>Sem teste</span>' : ''}${custo ? `<span>Custo: <b>${esc(custo)}</b></span>` : ''}<span>Tesouro: <b>${lo(e.tesouro)}</b></span></div>
    ${batalhaAcao ? '' : `<div class="botoes"><button class="btn primario" data-acao="fazer-acao" data-per="${per || ''}" data-cd="${cd || ''}" data-bonus="${bonus == null ? '' : bonus}">${ic('dado')} Fazer a ação</button></div>`}</div>`;
    if (batalhaAcao) html += painelBatalha(batalhaAcao, 'bandidos');
    return html;
  }

  function fazerAcao(per, cd, bonus) {
    const e = estado;
    const f = ficha;
    const t = e.turno;
    const a = ui.acao;
    const limite = t.semAcoes ? 0 : f.acoesPorTurno;
    if (t.acoes.length >= limite) return voo('As ações deste turno acabaram.');
    const pagar = (v) => {
      if ((Number(e.tesouro) || 0) < v) { voo(`Tesouro insuficiente: precisa de ${lo(v)}.`); return false; }
      e.tesouro = (Number(e.tesouro) || 0) - v;
      return true;
    };
    let teste = null;
    const rolarTeste = () => {
      const d = a.d20 !== '' && a.d20 != null ? Math.max(1, Math.min(20, Number(a.d20))) : 1 + Math.floor(Math.random() * 20);
      const total = d + bonus;
      const ok = d === 20 ? true : d === 1 ? false : total >= cd;
      teste = { d, total, ok };
      return ok;
    };
    const txtTeste = () => (teste ? ` — ${nomePer(per)}: d20 ${teste.d} ${sinal(bonus)} = ${teste.total} contra CD ${cd}: ${teste.ok ? 'sucesso' : 'falha'}${teste.d === 20 ? ' (20 natural)' : teste.d === 1 ? ' (1 natural)' : ''}` : '');
    const msgs = [];
    let nome = (M.ACOES.find((x) => x.id === a.tipo) || { nome: 'Outra ação' }).nome;
    switch (a.tipo) {
      case 'construir': {
        const m = CONSTRUCAO[a.construcao];
        if (!m) return voo('Escolha a construção.');
        if (f.construcoesContam >= f.maxConstrucoes) return voo(`O domínio já tem o máximo de construções (${f.maxConstrucoes}).`);
        const s = situacaoCatalogo(m);
        if (s.cls === 'nao' || s.cls === 'falta') return voo(`${m.nome}: ${s.txt}. Resolva o pré-requisito antes de construir.`);
        if (!pagar(m.custo)) return;
        nome = 'Construir ' + m.nome;
        if (rolarTeste()) { e.construcoes.push({ uid: R.uid(), id: m.id }); msgs.push(`${m.nome} erguida.`); } else msgs.push(`${m.custo} LO gastos sem resultado.`);
        break;
      }
      case 'governar': {
        if (t.governou) return voo('Governar só uma vez por turno de domínio.');
        if (f.nivel + 1 > f.nivelMaxDominio) return voo(`O terreno limita o domínio ao nível ${f.nivelMaxDominio}.`);
        if (!pagar(5 * (f.nivel + 1))) return;
        t.governou = true;
        if (rolarTeste()) msgs.push(R.mudarNivel(e, 1)); else msgs.push(`${5 * (f.nivel + 1)} LO gastos sem resultado.`);
        break;
      }
      case 'aumentar-corte': {
        if (a.modoCorte === 'aumentar') {
          if (e.corte === 'rica') return voo('A corte já é rica.');
          if (!pagar(1)) return;
          nome = 'Aumentar a corte';
          if (rolarTeste()) msgs.push(R.mudarCorte(e, 1) + ' Escolha os conselheiros novos em Corte e povo.');
        } else if (a.modoCorte === 'diminuir') {
          nome = 'Diminuir a corte';
          if (rolarTeste()) msgs.push(R.mudarCorte(e, -1));
        } else {
          if (!f.corte.conselheiros) return voo('Uma corte inexistente ou pobre não tem conselheiros para trocar.');
          nome = 'Trocar conselheiro';
          if (rolarTeste()) {
            const i = Number(a.slot) || 0;
            e.conselheiros[i] = { id: a.conselheiro, nome: '' };
            msgs.push(`Novo conselheiro: ${CONSELHEIRO[a.conselheiro].nome}.`);
          }
        }
        break;
      }
      case 'festival':
        if (!pagar(1)) return;
        if (rolarTeste()) msgs.push(R.mudarPopularidade(e, 1));
        break;
      case 'extorquir':
        if (rolarTeste()) { const r = R.rolar('1d6'); const v = r.total + f.nivel; e.tesouro = (Number(e.tesouro) || 0) + v; msgs.push(`+${v} LO (1d6 ${r.texto} + nível ${f.nivel}).`, R.mudarPopularidade(e, -1)); }
        break;
      case 'financas': {
        const q = Math.max(1, Number(a.quantia) || 1);
        if (a.financas === 'pp-lo' && (Number(e.regente.pp) || 0) < q * 1000) return voo(`Dinheiro pessoal insuficiente: ${q * 1000} PP.`);
        if (a.financas === 'lo-pp' && (Number(e.tesouro) || 0) < q) return voo('Tesouro insuficiente.');
        if (rolarTeste()) {
          if (a.financas === 'pp-lo') { e.regente.pp -= q * 1000; e.tesouro = (Number(e.tesouro) || 0) + q; msgs.push(`${q * 1000} PP viram ${q} LO.`); } else { e.tesouro -= q; e.regente.pp = (Number(e.regente.pp) || 0) + q * 1000; msgs.push(`${q} LO viram ${q * 1000} PP.`); }
        }
        break;
      }
      case 'convocar-camponeses': {
        if (!pagar(1)) return;
        const r = R.rolar('1d6');
        R.adicionarTropas(e, 'camponeses', r.total, true);
        msgs.push(`${r.total} unidades de camponeses até o fim do turno (1d6 ${r.texto}).`, R.mudarPopularidade(e, -1));
        break;
      }
      case 'recrutar-tropas': {
        const u = UNIDADE[a.unidade];
        const q = Math.max(1, Math.min(f.nivel, Number(a.qtd) || 1));
        if (!f.tem(u.construcao)) return voo(`Para recrutar ${u.nome.toLowerCase()} é preciso ${nomeC(u.construcao)}.`);
        if (!pagar(u.custo * q)) return;
        R.adicionarTropas(e, u.id, q, false);
        nome = `Recrutar ${q} de ${u.nome.toLowerCase()}`;
        msgs.push(`${q} unidade(s) por ${u.custo * q} LO.`);
        break;
      }
      case 'resolver-evento': {
        const comTeste = (id) => { const m = M.EVENTOS.find((x) => x.id === id); return m && m.pericias.length ? id : null; };
        const alvo = comTeste(a.evento) || comTeste(t.evento && !t.evento.resolvido && t.evento.id) || e.eventosAtivos.map((x) => comTeste(x.id)).find(Boolean);
        const meta = M.EVENTOS.find((x) => x.id === alvo);
        if (!meta) return voo('Nenhum evento para resolver com um teste.');
        nome = 'Resolver ' + meta.nome.toLowerCase();
        if (!per) { msgs.push('Marcado como ação gasta.'); break; }
        if (rolarTeste()) {
          if (t.evento && t.evento.id === alvo) t.evento.resolvido = true;
          e.eventosAtivos = e.eventosAtivos.filter((x) => x.id !== alvo);
          msgs.push('Evento resolvido.');
          if (alvo === 'corrupcao') msgs.push(R.mudarCorte(e, -1) + ' (demissões, ou execuções).');
        } else msgs.push('Não resolvido: aplique a consequência na etapa 1, se houver.');
        break;
      }
      case 'caravana': {
        const n = Math.max(1, Math.min(f.nivel, Number(a.dados) || 1));
        const r = R.rolar(n + 'd4');
        if (!pagar(r.total)) return;
        e.caravana = { dados: n, gasto: r.total, turno: t.numero };
        msgs.push(`Caravana com ${n}d4 = ${r.total} LO (${r.texto}). Volta na próxima etapa de impostos.`);
        break;
      }
      case 'outra':
        nome = a.texto || 'Outra ação';
        break;
      default: break;
    }
    const resumo = `${nome}${txtTeste()}. ${msgs.join(' ')}`.trim();
    t.acoes.push({ tipo: a.tipo, resumo });
    logT(resumo);
    ui.acao.d20 = '';
    voo(teste ? (teste.ok ? 'Sucesso! ' : 'Falhou. ') + msgs.join(' ') : msgs.join(' ') || 'Ação registrada.');
  }

  function ferramentas() {
    return `<div class="caixa-ferramentas"><h3>Ajustes rápidos</h3><p class="dica" style="margin-bottom:6px">Para aplicar à mão o que o mestre decidir. Durante um turno, tudo vai para o registro.</p><div class="botoes" style="margin:0">
      <button class="btn peq" data-acao="ajuste" data-valor="pop+">Popularidade +1</button><button class="btn peq" data-acao="ajuste" data-valor="pop-">Popularidade –1</button>
      <button class="btn peq" data-acao="ajuste" data-valor="corte+">Corte +1</button><button class="btn peq" data-acao="ajuste" data-valor="corte-">Corte –1</button>
      <button class="btn peq" data-acao="ajuste" data-valor="nivel-">Nível –1</button>
      <button class="btn peq" data-acao="ajuste" data-valor="construcao">Perder construção aleatória</button>
      <button class="btn peq" data-acao="ajuste" data-valor="unidade">Perder 1 unidade aleatória</button>
      <button class="btn peq" data-acao="ajuste" data-valor="tesouro">Somar ao tesouro…</button></div></div>`;
  }

  function secHistorico() {
    const e = estado;
    if (!e.historico.length) return cab('Histórico', 'Cada turno encerrado fica registrado aqui e vai para o anexo do PDF.') + '<div class="cartao" style="color:var(--tinta-2)">Nenhum turno encerrado ainda.</div>';
    return cab('Histórico', `${e.historico.length} turno(s) de domínio.`)
      + e.historico.slice().reverse().map((h) => `<details class="cartao" ${h === e.historico[e.historico.length - 1] ? 'open' : ''}><summary style="cursor:pointer"><b>Turno ${h.numero}</b>${h.data ? ' · ' + esc(h.data) : ''} <span class="pag">${esc(h.resumo || '')}</span></summary><ol class="log" style="margin-top:8px">${(h.log || []).map((l) => `<li>${esc(l)}</li>`).join('')}</ol><div class="botoes"><button class="btn discreto peq perigo" data-acao="apagar-turno" data-n="${h.numero}">${ic('lixo')} Apagar do histórico</button></div></details>`).join('');
  }

  function fontesRegras() {
    const caps = T.capitulo.map((s, i) => ({ id: 'c' + i, grupo: 'Livro básico, cap. 8', titulo: s.titulo, pagina: s.pagina === 'compilação do conversor' ? 'resumo' : s.pagina, texto: s.texto }));
    const sup = [
      { id: 's-santa', titulo: 'Ilha de Santa Sicária', pagina: 'LdB p. 27–28', chaves: ['santaSicaria', 'formulaDaPaz', 'pracaDaBeata'] },
      { id: 's-ruinas', titulo: 'Domínio de Ruínas', pagina: 'DB p. 12', chaves: ['ruinas'] },
      { id: 's-gedevan', mestre: true, titulo: 'Baronato de Gedevan', pagina: 'LdB p. 65–66', chaves: ['gedevanBaronato', 'gedevanHereot', 'gedevanEpilogo'] },
      { id: 's-corevan', mestre: true, titulo: 'Corevan', pagina: 'DB p. 35', chaves: ['terrasDeAventura', 'corevan'] },
      { id: 's-kregald', mestre: true, titulo: 'Kregald', pagina: 'DB p. 36', chaves: ['kregald'] },
      { id: 's-fontine', mestre: true, titulo: 'Fontine', pagina: 'DB p. 38', chaves: ['fontine'] },
    ].map((s) => ({ ...s, grupo: 'Domínios dos suplementos', texto: s.chaves.map((k) => T.suplementos[k]).join('\n\n') }));
    return [...caps, ...sup];
  }
  function secRegras() {
    const todas = fontesRegras().filter((s) => ui.mestre || !s.mestre);
    const ocultas = fontesRegras().some((s) => s.mestre) && !ui.mestre;
    const termo = ui.buscaRegras.trim();
    const lista = termo ? todas.filter((s) => (s.titulo + ' ' + s.texto).toLowerCase().includes(termo.toLowerCase())) : todas;
    const atual = lista.find((s) => s.id === ui.regra) || lista[0];
    let grupoAnt = '';
    const indice = lista.map((s) => {
      const g = s.grupo !== grupoAnt ? `<div class="grupo">${esc(s.grupo)}</div>` : '';
      grupoAnt = s.grupo;
      return g + `<button data-acao="regra" data-id="${s.id}" aria-pressed="${atual && atual.id === s.id}">${esc(s.titulo)} <span class="pag">${esc(s.pagina)}</span></button>`;
    }).join('');
    return cab('Regras', 'O capítulo de Domínios do livro básico (LB p. 288–304) inteiro, com as observações do conversor, e os trechos dos suplementos usados pelos domínios predefinidos.')
      + `<div class="filtros"><input type="search" data-ui="buscaRegras" data-foco="busca-r" value="${esc(ui.buscaRegras)}" placeholder="Buscar nas regras (ex.: caravana, revolta, castelo)"></div>`
      + `<div class="regras-layout"><nav class="regras-indice">${indice || '<p class="dica">Nada encontrado.</p>'}${ocultas ? `<div class="grupo">Só para o mestre</div><button class="regras-mestre" data-acao="revelar-mestre">${ic('olhoFechado')}<span><b>Domínios das aventuras.</b> Para o mestre apenas. Se for um jogador, por favor, não clicar.</span></button>` : ''}</nav>`
      + (atual ? `<article class="regras-texto texto-regra"><h2>${esc(atual.titulo)}</h2><p class="pag">${esc(atual.grupo)} · ${esc(atual.pagina)}</p>${md(atual.texto, termo)}</article>` : '') + '</div>';
  }

  function secExportar() {
    const e = estado;
    const f = ficha;
    const o = ui.pdf;
    const divergentes = M.CONSTRUCOES.filter((c) => c.desc);
    return cab('Exportar', 'A página 1 do PDF tem os mesmos campos da Ficha de Domínio oficial (LB p. 335), mais o Tesouro, que a oficial não tem. Os campos continuam editáveis em qualquer leitor de PDF.')
      + `<h2 class="secao">Anexos</h2>
        ${[['visao', 'Visão do domínio: o mapa ilustrado, numa página'], ['identidade', 'Identidade e notas'], ['resumo', 'Resumo calculado e avisos'], ['acoes', 'Ações de domínio com os bônus do regente'], ['construcoes', 'Texto completo das construções'], ['regras', 'Regras rápidas (turno, impostos, eventos, batalhas)'], ['historico', 'Histórico de turnos']].map(([k, r]) => `<label class="check"><input type="checkbox" data-pdf="${k}" ${o[k] ? 'checked' : ''}> ${r}</label>`).join('')}
        <div class="botoes" style="margin-top:14px"><button class="btn primario" data-acao="baixar-pdf">${ic('baixar')} Baixar PDF editável</button><button class="btn" data-acao="salvar-json">${ic('salvar')} Salvar .json</button></div>
        ${f.avisos.length ? nota('pendente', `<b>${f.avisos.length} aviso(s)</b> de regra; o PDF sai mesmo assim e os avisos vão para o anexo.`) : ''}`
      + `<h2 class="secao">Quando o livro se contradiz</h2>
        <p class="dica">A Tabela 8-10 e a descrição de algumas construções dizem coisas diferentes. O app usa a <b>descrição</b> por padrão, como o Ghanor Fichas faz com o texto das regras.</p>
        <div class="segmentos" role="group" aria-label="Leitura"><button data-acao="leitura" data-valor="descricao" aria-pressed="${e.opcoes.leitura !== 'tabela'}">Descrição</button><button data-acao="leitura" data-valor="tabela" aria-pressed="${e.opcoes.leitura === 'tabela'}">Tabela 8-10</button></div>
        <div class="cartao rolavel" style="padding:6px 10px;margin-top:10px"><table class="tabela"><thead><tr><th>Construção</th><th>Descrição</th><th>Tabela 8-10</th></tr></thead><tbody>${divergentes.map((c) => `<tr><td><b>${esc(c.nome)}</b></td><td>${esc(c.desc)}</td><td>${esc(c.beneficio)}</td></tr>`).join('')}
        <tr><td><b>Castelo (Fortificação)</b></td><td>Forte passa a +5</td><td>+10</td></tr><tr><td><b>Mina (terreno)</b></td><td>Só montanha</td><td>Montanha ou subterrâneo</td></tr></tbody></table></div>`;
  }

  const SECAO_FN = { inicio: secInicio, visao: secVisao, dominio: secDominio, terreno: secTerreno, corte: secCorte, construcoes: secConstrucoes, tropas: secTropas, regente: secRegente, turno: secTurno, historico: secHistorico, regras: secRegras, exportar: secExportar };

  // ---------- caminhos no estado ----------
  function definir(obj, caminho, valor) {
    const partes = caminho.split('.');
    let o = obj;
    for (let i = 0; i < partes.length - 1; i++) {
      const k = partes[i];
      if (o[k] == null) o[k] = /^\d+$/.test(partes[i + 1]) ? [] : {};
      o = o[k];
    }
    o[partes[partes.length - 1]] = valor;
  }
  const valorDe = (el) => {
    if (el.dataset.tipo === 'bool') return el.checked;
    if (el.dataset.tipo === 'num') return el.value === '' ? 0 : Number(el.value);
    return el.value;
  };

  function baixar(nome, blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = nome;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  const nomeArquivo = (ext) => (estado.identidade.nome || 'dominio').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '').toLowerCase() + ext;

  // ---------- eventos ----------
  document.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-acao]');
    if (!b || b.disabled) return;
    const acao = b.dataset.acao;
    const e = estado;
    const d = b.dataset;
    let foco = false;
    switch (acao) {
      case 'ir':
        if (!estado && !(SECOES.find((s) => s.id === d.secao) || {}).sempre) return;
        ui.secao = d.secao; foco = true; break;
      case 'usar-predef': {
        const p = P.find((x) => x.id === d.id);
        novoDominio(R.aplicarPredefinido(d.id, ui.escolhas[d.id]));
        ui.secao = 'visao'; ui.visaoSel = null; foco = true;
        voo(`${p.nome} criado. Tudo pode ser editado.`);
        break;
      }
      case 'ler-predef': {
        const mapa = { 'santa-sicaria': 's-santa', ruinas: 's-ruinas', gedevan: 's-gedevan', corevan: 's-corevan', kregald: 's-kregald', fontine: 's-fontine' };
        if (P.some((x) => x.id === d.id && !x.oficial)) ui.mestre = true;
        ui.regra = mapa[d.id]; ui.buscaRegras = ''; ui.secao = 'regras'; foco = true; break;
      }
      case 'trocar': banco.atual = d.id; estado = banco.dominios[d.id]; ui.secao = 'visao'; ui.visaoSel = null; salvar(); foco = true; break;
      case 'duplicar': {
        const copia = JSON.parse(JSON.stringify(banco.dominios[d.id]));
        copia.identidade.nome = (copia.identidade.nome || 'Domínio') + ' (cópia)';
        novoDominio(copia); voo('Cópia criada e aberta.'); break;
      }
      case 'excluir': {
        const alvo = banco.dominios[d.id];
        if (!confirm(`Excluir "${alvo.identidade.nome || 'sem nome'}" deste navegador? Se não tiver salvo o .json, ele se perde.`)) return;
        delete banco.dominios[d.id];
        if (banco.atual === d.id) { banco.atual = Object.keys(banco.dominios)[0] || null; estado = banco.atual ? banco.dominios[banco.atual] : null; }
        salvar(); break;
      }
      case 'abrir': $('#arquivo').click(); return;
      case 'salvar-json':
        if (!estado) return voo('Nenhum domínio aberto.');
        baixar(nomeArquivo('.json'), new Blob([JSON.stringify({ app: 'ghanor-dominios', ...estado }, null, 2)], { type: 'application/json' }));
        voo('Arquivo salvo.'); return;
      case 'baixar-pdf': {
        const orig = b.innerHTML;
        b.disabled = true; b.innerHTML = '<span class="carregando"></span> Gerando…';
        try {
          const { bytes, paginas } = await G.pdf.gerarPDF(R.calcular(e), e, ui.pdf);
          baixar(nomeArquivo('.pdf'), new Blob([bytes], { type: 'application/pdf' }));
          voo(`PDF com ${paginas} página(s) baixado.`);
        } catch (err) { console.error(err); voo('Erro ao gerar o PDF: ' + err.message); }
        b.disabled = false; b.innerHTML = orig;
        return;
      }
      case 'tipo': e.tipo = d.valor; break;
      case 'nivel': e.nivel = Math.max(1, (Number(e.nivel) || 1) + Number(d.delta)); break;
      case 'terreno': e.terreno.principal = d.valor; break;
      case 'corte': e.corte = d.valor; break;
      case 'pop': e.popularidade = d.valor; if (d.valor !== 'odiado') e.revolta = false; break;
      case 'tirar-conselheiro': e.conselheiros.splice(Number(d.i), 1); break;
      case 'filtro-per': ui.filtroPer = d.valor; break;
      case 'por-construcao': {
        const m = CONSTRUCAO[d.id];
        e.construcoes.push({ uid: R.uid(), id: d.id });
        const s = R.calcular(e).construcoes.find((c) => c.id === d.id && c.problemas.length);
        voo(s ? `${m.nome} posta, mas: ${s.problemas.join(' ')}` : `${m.nome} posta no domínio.`);
        break;
      }
      case 'tirar-construcao': e.construcoes = e.construcoes.filter((c) => c.uid !== d.uid); if (ui.visaoSel === d.uid) ui.visaoSel = null; break;
      case 'visao-sel': ui.visaoSel = ui.visaoSel === d.uid ? null : d.uid; break;
      case 'revelar-mestre': ui.mestre = true; break;
      case 'esconder-mestre': ui.mestre = false; break;
      case 'construcao-propria': e.construcoes.push({ uid: R.uid(), id: null, nome: 'Nova construção', pericia: '', custo: '', beneficio: '', fortificacao: 0, renda: '', contaNoLimite: true }); break;
      case 'por-tropa': {
        const u = e.tropas.find((x) => x.id === d.id && !x.temporaria);
        if (u) u.qtd += 1; else e.tropas.push({ uid: R.uid(), id: d.id, qtd: 1, temporaria: d.id === 'camponeses' });
        break;
      }
      case 'tropa-propria': e.tropas.push({ uid: R.uid(), id: null, nome: 'Nova tropa', qtd: 1, manutencao: 0.5, poder: 1, desl: '9m', defesa: 15, dano: '1d8' }); break;
      case 'qtd-tropa': { const u = e.tropas.find((x) => x.uid === d.uid); if (u) u.qtd = Math.max(0, (Number(u.qtd) || 0) + Number(d.delta)); break; }
      case 'tirar-tropa': e.tropas = e.tropas.filter((u) => u.uid !== d.uid); break;
      case 'regra': ui.regra = d.id; break;
      case 'leitura': e.opcoes.leitura = d.valor; break;
      // turno
      case 'iniciar-turno': iniciarTurno(); break;
      case 'etapa': e.turno.etapa = Number(d.valor); break;
      case 'rolar-evento': {
        const f = ficha;
        const vezes = f.aqueduto ? 2 : 1;
        const rolagens = Array.from({ length: vezes }, () => { const bruto = 1 + Math.floor(Math.random() * 100); return { bruto, total: Math.max(1, bruto + f.modEventos) }; });
        e.turno.evento = { rolagens };
        if (vezes === 1) { const x = eventoPorRolagem(rolagens[0].total); e.turno.evento.id = x.id; e.turno.evento.valor = rolagens[0].total; logT(`Evento: d% ${rolagens[0].bruto}${f.modEventos ? ' ' + f.modEventos : ''} = ${rolagens[0].total}: ${x.nome}.`); }
        break;
      }
      case 'escolher-evento': {
        const r = e.turno.evento.rolagens[Number(d.i)];
        const x = eventoPorRolagem(r.total);
        e.turno.evento.id = x.id; e.turno.evento.valor = r.total;
        logT(`Evento (Aqueduto, rolagens ${e.turno.evento.rolagens.map((y) => y.total).join(' e ')}): escolhido ${r.total}, ${x.nome}.`);
        break;
      }
      case 'limpar-evento': e.turno.evento = null; break;
      case 'rolar-sub': case 'sub-manual': {
        const n = acao === 'sub-manual' ? Number(d.valor) : 1 + Math.floor(Math.random() * 6);
        e.turno.evento.sub = n;
        logT(`1d6 do evento: ${n}.`);
        break;
      }
      case 'aplicar-sub': {
        const meta = M.EVENTOS.find((x) => x.id === e.turno.evento.id);
        logT(aplicarSub(e, meta, e.turno.evento.sub));
        e.turno.evento.subAplicado = true;
        break;
      }
      case 'conseq': {
        const lista = CONSEQ[e.turno.evento.id];
        const c = lista[Number(d.i)];
        const msgs = c.fn(e);
        logT(msgs);
        e.turno.evento.conseqFeitas = [...(e.turno.evento.conseqFeitas || []), Number(d.i)];
        voo(msgs.join(' '));
        break;
      }
      case 'rolar-batalha': {
        const meta = M.EVENTOS.find((x) => x.id === (d.chave === 'bandidos' ? 'bandidos' : e.turno.evento.id));
        const bt = batalhaDe(d.chave);
        if (d.valor === 'poder') { const expr = meta.batalha.poder.replace('nivel', String(ficha.nivel)); const r = R.rolar(expr); bt.poderInimigo = r.total; logT(`Poder inimigo ${expr}: ${r.texto} = ${r.total}.`); } else { const r = R.rolar(meta.batalha.guerra); bt.guerraInimigo = r.total; logT(`Guerra do líder inimigo ${meta.batalha.guerra}: ${r.texto} = ${r.total}.`); }
        break;
      }
      case 'lutar': {
        const bt = batalhaDe(d.chave);
        if (d.chave === 'bandidos' && e.turno.acoes.length >= (e.turno.semAcoes ? 0 : ficha.acoesPorTurno)) return voo('As ações deste turno acabaram.');
        const dr = bt.d20r !== '' && bt.d20r != null ? Number(bt.d20r) : 1 + Math.floor(Math.random() * 20);
        const di = bt.d20i !== '' && bt.d20i != null ? Number(bt.d20i) : 1 + Math.floor(Math.random() * 20);
        const br = Number(d.br); const bi = Number(d.bi);
        const totalR = dr + br; const totalI = di + bi;
        const r = R.resultadoBatalha(totalR - totalI, br, bi);
        bt.resultado = { ...r, totalR, totalI };
        bt.d20r = ''; bt.d20i = '';
        const resumoB = `${d.chave === 'bandidos' ? 'Enfrentar os bandidos' : 'Batalha'}: regente d20 ${dr} ${sinal(br)} = ${totalR} contra inimigo d20 ${di} ${sinal(bi)} = ${totalI}. ${r.texto}`;
        if (d.chave === 'bandidos') e.turno.acoes.push({ tipo: 'resolver-evento', resumo: resumoB });
        logT(resumoB);
        break;
      }
      case 'aplicar-batalha': {
        const bt = batalhaDe(d.chave);
        const r = bt.resultado;
        const msgs = [];
        if (r.unidades) { const x = R.rolar(r.unidades); msgs.push(`Unidades ${r.unidades}: ${x.total}. ${R.perderUnidades(e, x.total)}`); }
        if (r.lo) { const neg = r.lo.startsWith('-'); const x = R.rolar(r.lo.replace(/^[-+]/, '')); e.tesouro = (Number(e.tesouro) || 0) + (neg ? -x.total : x.total); msgs.push(`${neg ? 'Perde' : 'Ganha'} ${x.total} LO (${x.texto}).`); }
        if (r.construcao) msgs.push(R.removerConstrucaoAleatoria(e));
        if (r.nivel) msgs.push(R.mudarNivel(e, -1));
        if (r.vence && d.chave === 'bandidos') {
          e.eventosAtivos = e.eventosAtivos.filter((x) => x.id !== 'bandidos');
          if (e.turno.evento && e.turno.evento.id === 'bandidos') e.turno.evento.resolvido = true;
          msgs.push('Os bandidos foram derrotados.');
        }
        r.aplicado = true;
        logT(msgs.length ? msgs : ['Sem perdas.']);
        voo(msgs.join(' ') || 'Sem perdas.');
        break;
      }
      case 'impostos-tipo': ui.impostosTipo = d.valor; break;
      case 'rolar-impostos': case 'rerolar-impostos': {
        const f = ficha;
        const tipo = f.mistico ? 'mistico' : ui.impostosTipo;
        const itens = [];
        const add = (fonte, dados, sinalV = 1) => { const r = R.rolar(dados); itens.push({ fonte, dados: (sinalV < 0 ? '–' : '') + dados, total: sinalV * r.total, texto: r.texto }); };
        if (f.mistico) itens.push({ fonte: 'Domínio místico', dados: `${f.nivel} × 1`, total: f.nivel, texto: '' });
        else if (e.revolta) itens.push({ fonte: 'Impostos (revolta)', dados: '0', total: 0, texto: 'revolta: impostos 0 LO' });
        else add(`Impostos ${tipo}`, f.impostos[tipo]);
        f.rendas.filter((r) => !r.sempre && (!r.soAltos || tipo === 'altos')).forEach((r) => add(r.fonte, r.dados));
        e.turno.ajustesRenda.forEach((a) => add(a.fonte, a.dados, a.sinal));
        if (e.eventosAtivos.some((a) => a.id === 'corrupcao')) add('Corrupção', '1d6', -1);
        if (e.caravana && e.caravana.turno !== e.turno.numero) {
          const c = e.caravana;
          const d20 = 1 + Math.floor(Math.random() * 20);
          const bonus = f.pericias.nobreza.total + f.modAcoes;
          const total = d20 + bonus;
          const cdC = 20 + c.dados;
          const margem = total - cdC;
          const porDado = margem >= 10 ? '2d4+1' : margem >= 5 ? '1d6+1' : margem >= 0 ? '1d4+1' : null;
          if (porDado) { let soma = 0; const partes = []; for (let k = 0; k < c.dados; k++) { const r = R.rolar(porDado); soma += r.total; partes.push(r.total); } itens.push({ fonte: 'Caravana', dados: `${c.dados} × ${porDado}`, total: soma, texto: `Nobreza d20 ${d20} ${sinal(bonus)} = ${total} contra CD ${cdC}; ${partes.join(' + ')}` }); } else itens.push({ fonte: 'Caravana perdida', dados: '—', total: 0, texto: `Nobreza d20 ${d20} ${sinal(bonus)} = ${total} contra CD ${cdC}: falhou` });
        }
        e.turno.impostos = { tipo, itens, aplicado: false };
        break;
      }
      case 'aplicar-impostos': {
        const f = ficha;
        const imp = e.turno.impostos;
        const ganho = imp.itens.reduce((s, it) => s + (Number(it.total) || 0), 0);
        const msgs = [`Ganhos: ${imp.itens.map((it) => `${it.fonte} ${dec(it.total)}`).join(', ')} = ${lo(ganho)}.`];
        e.tesouro = (Number(e.tesouro) || 0) + ganho;
        if (e.caravana && e.caravana.turno !== e.turno.numero) e.caravana = null;
        if (f.manutCorte) {
          if (e.tesouro >= f.manutCorte) { e.tesouro -= f.manutCorte; msgs.push(`Corte paga: ${lo(f.manutCorte)}.`); } else { msgs.push('Não deu para pagar a corte! ' + R.mudarCorte(e, -1) + ' –5 nas ações deste turno.'); e.turno.corteNaoPaga = true; }
        }
        const perdidas = [];
        e.tropas.forEach((u) => {
          const m = u.id ? UNIDADE[u.id].manutencao : Number(u.manutencao) || 0;
          if (!m) return;
          let pagas = 0;
          for (let k = 0; k < u.qtd; k++) { if (e.tesouro >= m) { e.tesouro -= m; pagas++; } }
          if (pagas < u.qtd) perdidas.push(`${u.qtd - pagas} de ${(u.id ? UNIDADE[u.id].nome : u.nome).toLowerCase()}`);
          u.qtd = pagas;
        });
        e.tropas = e.tropas.filter((u) => u.qtd > 0 || !u.id);
        if (f.manutTropas) msgs.push(perdidas.length ? `Tropas sem pagamento, perdidas: ${perdidas.join(', ')}.` : `Tropas pagas: ${lo(f.manutTropas)}.`);
        if (imp.tipo === 'baixos') msgs.push(R.mudarPopularidade(e, 1));
        if (imp.tipo === 'altos') msgs.push(R.mudarPopularidade(e, -1));
        e.tesouro = Math.round(e.tesouro * 100) / 100;
        msgs.push(`Tesouro: ${lo(e.tesouro)}.`);
        imp.aplicado = true;
        logT(msgs);
        break;
      }
      case 'fazer-acao': fazerAcao(d.per || null, Number(d.cd) || null, d.bonus === '' ? null : Number(d.bonus)); break;
      case 'finalizar-turno': {
        const t = e.turno;
        if (!t.impostos || !t.impostos.aplicado) { if (!confirm('Os impostos deste turno não foram aplicados. Encerrar mesmo assim?')) return; }
        const msgs = [];
        const temp = e.tropas.filter((u) => u.temporaria);
        if (temp.length) { e.tropas = e.tropas.filter((u) => !u.temporaria); msgs.push('Os camponeses convocados voltam para casa.'); }
        if (e.eventosAtivos.some((a) => a.id === 'bandidos')) msgs.push('Bandidos à solta: ' + R.mudarPopularidade(e, -1));
        if (e.revolta && e.tipo !== 'mistico') msgs.push('Revolta: ' + R.removerConstrucaoAleatoria(e));
        logT(msgs);
        const ev = t.evento && t.evento.id ? M.EVENTOS.find((x) => x.id === t.evento.id).nome : ((t.nivelInicio || ficha.nivel) < 3 ? 'sem eventos' : 'evento não rolado');
        e.historico.push({ numero: t.numero, data: t.data, resumo: [ev, t.impostos ? 'impostos ' + t.impostos.tipo : null, `${t.acoes.length} ação(ões)`, 'tesouro ' + lo(e.tesouro)].filter(Boolean).join(' · '), log: t.log });
        e.turno = null;
        voo(`Turno ${t.numero} encerrado e registrado no histórico.`);
        break;
      }
      case 'cancelar-turno': {
        if (!confirm('Desfazer o turno inteiro? O domínio volta a como estava antes de começar o turno.')) return;
        const copia = e.turno.copia;
        Object.keys(e).forEach((k) => { delete e[k]; });
        Object.assign(e, normalizar(copia));
        voo('Turno desfeito.');
        break;
      }
      case 'ajuste': {
        let msg = '';
        if (d.valor === 'pop+') msg = R.mudarPopularidade(e, 1);
        if (d.valor === 'pop-') msg = R.mudarPopularidade(e, -1);
        if (d.valor === 'corte+') msg = R.mudarCorte(e, 1);
        if (d.valor === 'corte-') msg = R.mudarCorte(e, -1);
        if (d.valor === 'nivel-') msg = R.mudarNivel(e, -1);
        if (d.valor === 'construcao') msg = R.removerConstrucaoAleatoria(e);
        if (d.valor === 'unidade') msg = R.perderUnidades(e, 1);
        if (d.valor === 'tesouro') {
          const v = prompt('Quantos LO somar ao tesouro? (use negativo para tirar)', '1');
          if (v == null || v === '' || isNaN(Number(v.replace(',', '.')))) return;
          const n = Number(v.replace(',', '.'));
          e.tesouro = Math.round(((Number(e.tesouro) || 0) + n) * 100) / 100;
          msg = `Tesouro ${n >= 0 ? '+' : ''}${dec(n)} LO: ${lo(e.tesouro)}.`;
        }
        logT('Ajuste manual: ' + msg);
        voo(msg);
        break;
      }
      case 'apagar-turno':
        if (!confirm('Apagar este turno do histórico? As mudanças no domínio continuam.')) return;
        e.historico = e.historico.filter((h) => String(h.numero) !== d.n);
        break;
      default: return;
    }
    salvar();
    render(foco);
  });

  // campos de texto e números: atualizam o estado e o painel; selects e checkboxes redesenham tudo
  function aoEditar(ev, final) {
    const el = ev.target;
    const d = el.dataset;
    if (!d) return;
    let redesenhar = final && (el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'number');
    if (d.campo) {
      if (!final && el.type === 'number') return;
      definir(estado, d.campo, valorDe(el));
      if (d.campo === 'identidade.nome' && !final) $('#marca-nome').textContent = el.value || 'editor de domínios e turnos';
    } else if (d.lista) {
      if (!final && el.type === 'number') return;
      const item = estado[d.lista].find((x) => x.uid === d.uid);
      if (item) item[d.prop] = valorDe(el);
    } else if (d.ui) {
      ui[d.ui] = el.type === 'checkbox' ? el.checked : el.value;
      if (!final && el.type === 'search') { render(); return; }
      redesenhar = final;
    } else if (d.uiAcao) {
      if (!final && el.tagName !== 'SELECT') return;
      ui.acao[d.uiAcao] = el.value;
      redesenhar = true;
    } else if (d.batalha) {
      if (!final) return;
      const bt = batalhaDe(d.chave);
      if (!bt) return;
      if (d.batalha.startsWith('aliados.')) bt.aliados[d.batalha.slice(8)] = el.value; else bt[d.batalha] = el.value;
      redesenhar = true;
    } else if (d.imposto != null) {
      if (!final) return;
      estado.turno.impostos.itens[Number(d.imposto)].total = Number(el.value) || 0;
      redesenhar = true;
    } else if (d.pdf) {
      ui.pdf[d.pdf] = el.checked;
      return;
    } else if (d.acaoChange) {
      if (!final) return;
      if (d.acaoChange === 'escolha-predef') ui.escolhas[d.id] = el.value;
      if (d.acaoChange === 'conselheiro') {
        const i = Number(d.i);
        estado.conselheiros[i] = { ...(estado.conselheiros[i] || { nome: '' }), id: el.value };
        estado.conselheiros = estado.conselheiros.filter((c, k) => c && (c.id || k < ficha.corte.conselheiros));
      }
      if (d.acaoChange === 'evento-manual' && el.value) {
        const x = M.EVENTOS.find((y) => y.id === el.value);
        estado.turno.evento = { id: x.id, valor: null };
        logT(`Evento escolhido pelo mestre: ${x.nome}.`);
      }
      redesenhar = true;
    } else return;
    if (estado) salvar();
    if (redesenhar) render(); else { ficha = estado ? R.calcular(estado) : null; renderPainel(); renderNav(); }
  }
  document.addEventListener('input', (ev) => aoEditar(ev, false));
  // detalhes abertos continuam abertos depois de redesenhar
  document.addEventListener('toggle', (ev) => {
    const k = ev.target.dataset && ev.target.dataset.abre;
    if (k) { if (ev.target.open) ui.abertos.add(k); else ui.abertos.delete(k); }
  }, true);
  // medalhões do mapa (SVG) respondem a Enter e Espaço como botões
  document.addEventListener('keydown', (ev) => {
    const el = ev.target;
    if ((ev.key === 'Enter' || ev.key === ' ') && el.getAttribute && el.getAttribute('role') === 'button' && el.dataset.acao) {
      ev.preventDefault();
      const uid = el.dataset.uid;
      el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const de = corpo.querySelector(`[data-acao="visao-sel"][data-uid="${CSS.escape(uid || '')}"]`);
      if (de) de.focus();
    }
  });
  document.addEventListener('change', (ev) => aoEditar(ev, true));

  $('#arquivo').addEventListener('change', async (ev) => {
    const arq = ev.target.files[0];
    ev.target.value = '';
    if (!arq) return;
    try {
      const s = JSON.parse(await arq.text());
      if (!s || !s.identidade || !Array.isArray(s.construcoes)) throw new Error('não parece um domínio do Ghanor Domínios');
      delete s.app;
      novoDominio(s);
      ui.secao = 'visao';
      render(true);
      voo(`"${estado.identidade.nome || 'Domínio'}" aberto.`);
    } catch (err) { voo('Não deu para abrir: ' + err.message); }
  });

  render();
})();
