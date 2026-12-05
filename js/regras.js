/*
 * Motor de regras de domínios (LB p. 288–304). Recebe o estado do domínio e devolve a
 * ficha calculada (limites, Fortificação, rendas, manutenção, bônus das ações, avisos).
 * Também traz os dados e as funções que aplicam o turno de domínio ao estado.
 */
(function (raiz) {
  const G = raiz.GHANOR = raiz.GHANOR || {};
  const M = G.mecanica;

  const porId = (lista) => Object.fromEntries(lista.map((x) => [x.id, x]));
  const TERRENO = porId(M.TERRENOS);
  const CORTE = porId(M.CORTES);
  const POP = porId(M.POPULARIDADE);
  const PERICIA = porId(M.PERICIAS);
  const CONSELHEIRO = porId(M.CONSELHEIROS);
  const CONSTRUCAO = porId(M.CONSTRUCOES);
  const UNIDADE = porId(M.UNIDADES);
  const ACAO = porId(M.ACOES);
  const ORDEM_POP = M.POPULARIDADE.map((p) => p.id);
  const ORDEM_CORTE = M.CORTES.map((c) => c.id);
  const NIVEL_MAX_ABSOLUTO = 7; // escala de 1 a 7 (LB p. 289)

  const sinal = (n) => (n == null ? '' : n >= 0 ? '+' + n : '–' + Math.abs(n));
  const lo = (n) => {
    const v = Math.round((Number(n) || 0) * 100) / 100;
    return String(v).replace('.', ',').replace('-', '–') + ' LO';
  };
  const uid = () => Math.random().toString(36).slice(2, 10);

  function estadoNovo() {
    const pericias = {};
    M.PERICIAS.forEach((p) => { pericias[p.id] = { bonus: 0, treinada: false }; });
    return {
      versao: 1,
      predefinido: null,
      identidade: { nome: '', regente: '', jogador: '', lema: '', brasao: '', gentilico: '', comunidades: '', localizacao: '', descricao: '' },
      tipo: 'normal',
      nivel: 1,
      terreno: { principal: 'planicie', agua: false, elementoMistico: false, elementoDescricao: '', racaRegente: '', nivelDominioNormal: 0, elfico: false },
      corte: 'inexistente',
      conselheiros: [],
      popularidade: 'tolerado',
      revolta: false,
      tesouro: 0,
      fortificacaoAjuste: 0,
      construcoes: [],
      tropas: [],
      regente: { nivel: 1, pp: 0, pericias },
      opcoes: { leitura: 'descricao', grupo: false },
      membros: '',
      notas: '',
      eventosAtivos: [],
      caravana: null,
      historico: [],
      turno: null,
    };
  }

  const treinoPorNivel = (n) => (n >= 15 ? 6 : n >= 7 ? 4 : 2); // LB p. 75

  /** Uma construção do estado com os dados do catálogo resolvidos. */
  function resolverConstrucao(c, leitura) {
    const meta = c.id ? CONSTRUCAO[c.id] : null;
    if (meta) {
      const beneficio = leitura === 'descricao' && meta.desc ? meta.desc : meta.beneficio;
      return { ...c, meta, nome: meta.nome, pericia: meta.pericia, custo: meta.custo, beneficio, personalizada: false };
    }
    return {
      ...c, meta: null, personalizada: true, nome: c.nome || 'Construção sem nome',
      pericia: c.pericia || '', custo: c.custo === '' || c.custo == null ? null : Number(c.custo),
      beneficio: c.beneficio || '', fortificacao: Number(c.fortificacao) || 0, renda: c.renda || '',
      contaNoLimite: c.contaNoLimite !== false,
    };
  }

  /** Dado de ganho da fazenda (LB p. 294–296). */
  function dadoFazenda(tem) {
    const d = tem('moinho') ? 'd8' : 'd6';
    return tem('celeiro') ? '1' + d : '1' + d + '–2';
  }

  function calcular(e) {
    const avisos = [];
    const info = [];
    const leitura = e.opcoes && e.opcoes.leitura === 'tabela' ? 'tabela' : 'descricao';
    const mistico = e.tipo === 'mistico';

    // terreno e níveis (Tabela 8-9)
    const t = TERRENO[e.terreno.principal] || TERRENO.planicie;
    let maxBase = t.max;
    if (t.maxRaca && e.terreno.racaRegente === t.maxRaca.raca) maxBase = t.maxRaca.max;
    const nivelMaximo = Math.min(NIVEL_MAX_ABSOLUTO, maxBase + (e.terreno.agua ? 1 : 0));
    const potencialMagico = t.potencial + (e.terreno.elementoMistico ? 1 : 0);
    let nivelMaxDominio = nivelMaximo;
    if (mistico) {
      const civ = e.terreno.elfico ? 0 : Math.max(0, Number(e.terreno.nivelDominioNormal) || 0);
      nivelMaxDominio = potencialMagico - civ;
      if (civ) info.push(`Domínio místico na mesma terra de um domínio normal de nível ${civ}: o nível máximo cai para ${potencialMagico} – ${civ} = ${nivelMaxDominio} (LB p. 301).`);
      if (Number(e.terreno.nivelDominioNormal) > 0) info.push('Se você também for regente do domínio normal, recebe o dinheiro e os benefícios das construções dos dois, mas continua com as mesmas ações de domínio por turno, divididas entre ambos (LB p. 301).');
      if (potencialMagico > NIVEL_MAX_ABSOLUTO) info.push('O Potencial Mágico passa de 7, mas a escala de domínios vai de 1 a 7. O livro não diz se um domínio místico pode passar do nível 7: fica a critério do mestre.');
    }
    const nivel = Math.max(1, Math.round(Number(e.nivel) || 1));
    if (nivel > nivelMaxDominio) avisos.push(`Nível ${nivel} acima do máximo do terreno (${nivelMaxDominio}).`);
    const impostos = M.IMPOSTOS[Math.min(nivel, 7)];

    // corte e conselheiros
    const corte = CORTE[e.corte] || CORTE.inexistente;
    const conselheiros = (e.conselheiros || []).map((c) => ({ ...c, meta: CONSELHEIRO[c.id] })).filter((c) => c.meta);
    if (conselheiros.length > corte.conselheiros) avisos.push(`A corte ${corte.nome.toLowerCase()} fornece ${corte.conselheiros === 0 ? 'nenhum conselheiro' : corte.conselheiros === 1 ? 'um conselheiro' : 'três conselheiros'}; há ${conselheiros.length} na ficha.`);
    else if (conselheiros.length < corte.conselheiros) info.push(`A corte ${corte.nome.toLowerCase()} fornece ${corte.conselheiros} conselheiro${corte.conselheiros > 1 ? 's' : ''}: escolha ${corte.conselheiros - conselheiros.length} na seção Corte.`);
    const ativos = conselheiros.slice(0, corte.conselheiros);
    const repetidos = ativos.map((c) => c.id).filter((id, i, a) => a.indexOf(id) !== i);
    if (repetidos.length) avisos.push('Conselheiro repetido: ' + repetidos.map((id) => CONSELHEIRO[id].nome).join(', ') + '.');

    // popularidade
    const pop = mistico ? null : (POP[e.popularidade] || POP.tolerado);
    if (!mistico && e.revolta) avisos.push('Revolta em andamento: impostos 0 LO e uma construção aleatória é destruída no fim de cada turno, até a popularidade voltar a Impopular ou melhor (LB p. 303).');

    // construções
    const lista = (e.construcoes || []).map((c) => resolverConstrucao(c, leitura));
    const ids = new Set(lista.filter((c) => c.meta).map((c) => c.id));
    const tem = (id) => ids.has(id);
    const contam = lista.filter((c) => !c.personalizada || c.contaNoLimite);
    const maxConstrucoes = 3 * nivel;
    if (contam.length > maxConstrucoes) avisos.push(`${contam.length} construções para um máximo de ${maxConstrucoes} (3 × nível ${nivel}).`);
    let povoados = lista.filter((c) => c.id === 'povoado-afastado').length;
    const contagem = {};
    lista.forEach((c) => {
      c.problemas = []; c.notas = [];
      if (!c.meta) return;
      contagem[c.id] = (contagem[c.id] || 0) + 1;
      const faltaReq = c.meta.req.filter((r) => !tem(r));
      if (faltaReq.length) c.problemas.push('Pré-requisito: ' + faltaReq.map((r) => CONSTRUCAO[r].nome.toLowerCase()).join(', ') + '.');
      const faltaTab = c.meta.reqTabela.filter((r) => !tem(r) && !c.meta.req.includes(r));
      if (faltaTab.length) c.notas.push('Na Tabela 8-10 aparece recuada sob ' + faltaTab.map((r) => CONSTRUCAO[r].nome.toLowerCase()).join(', ') + ' (a descrição não pede pré-requisito).');
      const terrenos = leitura === 'tabela' && c.meta.terrenoTabela ? c.meta.terrenoTabela : c.meta.terreno;
      if (terrenos && !terrenos.includes(t.id)) {
        if (povoados > 0) { povoados--; c.notas.push('Erguida em outro terreno graças ao Povoado Afastado.'); }
        else c.problemas.push('Exige terreno ' + terrenos.map((x) => TERRENO[x].nome.toLowerCase()).join(' ou ') + ' (ou um Povoado Afastado livre).');
      }
      if (mistico && !['misticismo', 'religiao'].includes(c.meta.pericia)) c.problemas.push('Domínios místicos só podem ter construções de Misticismo ou Religião (LB p. 300).');
      if (c.meta.divergente || c.meta.desc) c.notas.push('Livro diverge: a tabela diz "' + c.meta.beneficio + '"' + (c.meta.desc ? '; a descrição, "' + c.meta.desc + '"' : '') + '. Leitura em uso: ' + (leitura === 'descricao' ? 'descrição' : 'tabela') + '.');
    });
    Object.entries(contagem).filter(([id, n]) => n > 1 && id !== 'arena-clandestina').forEach(([id]) => info.push(`${CONSTRUCAO[id].nome} aparece mais de uma vez. O livro não diz se uma construção pode se repetir (só a Arena Clandestina fala em "cumulativo"): combine com o mestre.`));
    lista.filter((c) => c.problemas.length).forEach((c) => avisos.push(`${c.nome}: ${c.problemas.join(' ')}`));

    // Fortificação (LB p. 290 e construções)
    const fort = [];
    if (tem('forte')) {
      const v = tem('castelo') ? (leitura === 'tabela' ? 10 : 5) : 2;
      fort.push({ fonte: tem('castelo') ? 'Forte com Castelo' : 'Forte', valor: v });
    } else if (tem('castelo')) info.push('Castelo sem Forte não muda a Fortificação.');
    if (tem('palicada')) fort.push({ fonte: tem('muralha') ? 'Paliçada com Muralha' : 'Paliçada', valor: tem('muralha') ? 5 : 2 });
    else if (tem('muralha')) info.push('Muralha sem Paliçada não muda a Fortificação.');
    lista.filter((c) => c.personalizada && c.fortificacao).forEach((c) => fort.push({ fonte: c.nome, valor: c.fortificacao }));
    if (Number(e.fortificacaoAjuste)) fort.push({ fonte: 'Ajuste manual', valor: Number(e.fortificacaoAjuste) });
    const fortificacao = fort.reduce((s, f) => s + f.valor, 0);

    // rendas por turno
    const rendas = [];
    if (mistico) rendas.push({ fonte: 'Domínio místico (1 LO por nível)', dados: String(nivel), sempre: true });
    if (tem('fazenda')) rendas.push({ fonte: 'Fazenda' + (tem('celeiro') || tem('moinho') ? ' (' + ['celeiro', 'moinho'].filter(tem).join(' e ') + ')' : ''), dados: dadoFazenda(tem) });
    if (tem('feira')) rendas.push({ fonte: tem('mercado') ? 'Feira com Mercado' : 'Feira', dados: tem('mercado') ? '1d8' : '1d4' });
    lista.filter((c) => c.id === 'madeireira').forEach(() => rendas.push({ fonte: 'Madeireira', dados: '1d8' }));
    lista.filter((c) => c.id === 'mina').forEach(() => rendas.push({ fonte: 'Mina', dados: '1d12' }));
    lista.filter((c) => c.id === 'porto').forEach(() => rendas.push({ fonte: 'Porto', dados: '1d6' }));
    if (tem('posto-de-pedagio')) rendas.push({ fonte: 'Posto de Pedágio (só com impostos altos)', dados: String(nivel), soAltos: true });
    lista.filter((c) => c.personalizada && c.renda).forEach((c) => rendas.push({ fonte: c.nome, dados: c.renda }));

    // modificador de eventos aleatórios
    let modEventos = 0;
    lista.forEach((c) => { if (c.id === 'madeireira') modEventos -= 10; if (c.id === 'mina') modEventos -= 20; });

    // tropas
    const tropas = (e.tropas || []).map((u) => {
      const meta = u.id ? UNIDADE[u.id] : null;
      const r = meta
        ? { ...u, meta, nome: meta.nome, manutencao: meta.manutencao, poder: meta.poder, desl: meta.desl, defesa: meta.defesa, dano: meta.dano, nota: u.nota || meta.nota || '' }
        : { ...u, meta: null, nome: u.nome || 'Tropa sem nome', manutencao: Number(u.manutencao) || 0, poder: Number(u.poder) || 0 };
      r.qtd = Math.max(0, Math.round(Number(u.qtd) || 0));
      r.manutencaoTotal = r.qtd * r.manutencao;
      r.poderTotal = r.qtd * r.poder;
      return r;
    });
    tropas.filter((u) => u.meta && u.meta.construcao && !tem(u.meta.construcao)).forEach((u) => info.push(`${u.nome}: para recrutar mais é preciso ${CONSTRUCAO[u.meta.construcao].nome} (as tropas que já existem continuam).`));
    const totalUnidades = tropas.reduce((s, u) => s + u.qtd, 0);
    const poderTotal = tropas.reduce((s, u) => s + u.poderTotal, 0);
    const manutTropas = tropas.reduce((s, u) => s + u.manutencaoTotal, 0);
    const manutencao = corte.manutencao + manutTropas;

    // regente: perícias para ações de domínio (conselheiros dão o treino, LB p. 290)
    const nivelRegente = Math.max(1, Math.min(20, Math.round(Number(e.regente.nivel) || 1)));
    const treino = treinoPorNivel(nivelRegente);
    const pericias = {};
    M.PERICIAS.forEach((p) => {
      const s = (e.regente.pericias || {})[p.id] || { bonus: 0, treinada: false };
      const cons = ativos.find((c) => c.meta.pericia === p.id);
      const extra = cons && !s.treinada ? treino : 0;
      pericias[p.id] = { ...p, base: Number(s.bonus) || 0, treinada: !!s.treinada, conselheiro: cons ? cons.meta.nome : null, extra, total: (Number(s.bonus) || 0) + extra };
    });
    const modAcoes = corte.mod + (pop ? pop.mod : 0);
    const modDetalhe = [];
    if (corte.mod) modDetalhe.push({ fonte: 'Corte ' + corte.nome.toLowerCase(), valor: corte.mod });
    if (pop && pop.mod) modDetalhe.push({ fonte: 'Popularidade ' + pop.nome.toLowerCase(), valor: pop.mod });

    const proximo = nivel + 1;
    const cdAcao = (a, extraCD) => {
      if (!a.cd) return null;
      if (a.cd.tipo === 'fixa') return a.cd.base;
      if (a.cd.tipo === 'nivel') return a.cd.base + nivel + (extraCD || 0);
      if (a.cd.tipo === 'governar') return 20 + 2 * proximo;
      return null;
    };
    const acoes = M.ACOES.map((a) => {
      const per = a.pericia && PERICIA[a.pericia] ? pericias[a.pericia] : null;
      const bonusExtra = a.id === 'governar' && tem('banhos-publicos') ? 5 : 0;
      return {
        ...a,
        cdValor: cdAcao(a),
        bonus: per ? per.total + modAcoes + bonusExtra : null,
        bonusExtra,
        custoTexto: a.id === 'governar' ? `${5 * proximo} LO (5 × nível ${proximo})` : a.custo,
        disponivel: a.requer ? tem(a.requer) : true,
      };
    });

    const resultado = {
      mistico, leitura, nivel, terreno: t, nivelMaximo, potencialMagico, nivelMaxDominio, impostos,
      populacao: mistico ? 'Sem população residente' : M.POPULACAO[Math.min(nivel, 7)],
      corte, conselheiros: ativos, conselheirosExtras: conselheiros.slice(corte.conselheiros), pop,
      construcoes: lista, maxConstrucoes, construcoesContam: contam.length, tem,
      fortificacao, fortificacaoDetalhe: fort,
      rendas, modEventos, aqueduto: tem('aqueduto'),
      tropas, totalUnidades, poderTotal, manutencao, manutCorte: corte.manutencao, manutTropas,
      maxUnidadesAventura: nivel,
      pmExtra: mistico ? nivel * nivel : 0,
      acoesPorTurno: 2 + corte.acoesExtra,
      pericias, treino, nivelRegente, modAcoes, modDetalhe, acoes,
      avisos, info,
    };
    return resultado;
  }

  // ---------- dados ----------
  let aleatorio = Math.random;
  const d = (lados) => 1 + Math.floor(aleatorio() * lados);
  /** Rola expressões como "2d6+2", "1d6–2", "3", "1d12×3". Devolve { total, texto }. */
  function rolar(expr) {
    const s = String(expr).replace(/–/g, '-').replace(/\s+/g, '').replace(/x/gi, '×');
    let mult = 1;
    let base = s;
    const m = s.match(/^(.*)×(\d+)$/);
    if (m) { base = m[1]; mult = Number(m[2]); }
    let total = 0;
    const partes = [];
    const termos = base.match(/[+-]?[^+-]+/g) || [];
    for (const termo of termos) {
      const neg = termo.startsWith('-');
      const tt = termo.replace(/^[+-]/, '');
      const dm = tt.match(/^(\d*)d(\d+)$/i);
      if (dm) {
        const n = Number(dm[1] || 1);
        const lados = Number(dm[2]);
        for (let k = 0; k < mult; k++) {
          const r = Array.from({ length: n }, () => d(lados));
          const soma = r.reduce((a, b) => a + b, 0);
          total += neg ? -soma : soma;
          partes.push((neg ? '–' : '') + '[' + r.join(', ') + ']');
        }
      } else if (/^\d+(\.\d+)?$/.test(tt)) {
        const v = Number(tt) * (mult > 1 && termos.length === 1 ? mult : 1);
        total += neg ? -v : v;
        partes.push((neg ? '–' : '') + v);
      }
    }
    return { total, texto: partes.join(' + ').replace(/\+ –/g, '– ') };
  }

  // ---------- mudanças de estado (usadas pelo turno e pelos botões) ----------
  /** Move a popularidade e cuida da revolta (LB p. 290 e 303). Devolve a frase do que aconteceu. */
  function mudarPopularidade(e, delta) {
    if (e.tipo === 'mistico') return 'Domínio místico não tem popularidade.';
    let i = ORDEM_POP.indexOf(e.popularidade);
    if (i < 0) i = 2;
    const alvo = i + delta;
    let frase;
    if (alvo < 0) {
      e.popularidade = 'odiado';
      const ja = e.revolta;
      e.revolta = true;
      frase = ja ? 'A popularidade já estava em Odiado: a revolta continua.' : 'A popularidade caiu abaixo de Odiado: começa uma revolta!';
    } else {
      e.popularidade = ORDEM_POP[Math.min(ORDEM_POP.length - 1, alvo)];
      frase = 'Popularidade: ' + POP[e.popularidade].nome + '.';
      if (e.revolta && ORDEM_POP.indexOf(e.popularidade) >= 1) { e.revolta = false; frase += ' A revolta termina.'; }
    }
    return frase;
  }
  function mudarCorte(e, delta) {
    const i = Math.max(0, Math.min(ORDEM_CORTE.length - 1, ORDEM_CORTE.indexOf(e.corte) + delta));
    e.corte = ORDEM_CORTE[i];
    return 'Corte: ' + CORTE[e.corte].nome + '.';
  }
  function removerConstrucaoAleatoria(e) {
    if (!e.construcoes.length) return 'Não há construções para perder.';
    const i = Math.floor(aleatorio() * e.construcoes.length);
    const [c] = e.construcoes.splice(i, 1);
    const nome = c.id ? CONSTRUCAO[c.id].nome : c.nome;
    return 'Construção destruída: ' + nome + '.';
  }
  function perderUnidades(e, n) {
    const perdidas = [];
    for (let k = 0; k < n; k++) {
      const vivas = e.tropas.filter((u) => u.qtd > 0);
      if (!vivas.length) break;
      const total = vivas.reduce((s, u) => s + u.qtd, 0);
      let r = Math.floor(aleatorio() * total);
      const u = vivas.find((x) => (r -= x.qtd) < 0);
      u.qtd -= 1;
      perdidas.push(u.id ? UNIDADE[u.id].nome : u.nome);
    }
    e.tropas = e.tropas.filter((u) => u.qtd > 0);
    if (!perdidas.length) return 'Não havia unidades para perder.';
    const cont = {};
    perdidas.forEach((p) => { cont[p] = (cont[p] || 0) + 1; });
    return 'Unidades perdidas: ' + Object.entries(cont).map(([k, v]) => `${v} de ${k.toLowerCase()}`).join(', ') + '.';
  }
  function adicionarTropas(e, id, qtd, temporaria) {
    const existente = e.tropas.find((u) => u.id === id && !!u.temporaria === !!temporaria);
    if (existente) existente.qtd += qtd; else e.tropas.push({ uid: uid(), id, qtd, temporaria: !!temporaria });
  }
  function mudarNivel(e, delta) {
    e.nivel = Math.max(1, (Number(e.nivel) || 1) + delta);
    return 'Nível do domínio: ' + e.nivel + '.';
  }

  /** Resultado da batalha (LB p. 303). margem = total do regente – total do inimigo; empate vai para o maior bônus (LB p. 178). */
  function resultadoBatalha(margem, bonusRegente, bonusInimigo) {
    let m = margem;
    if (m === 0) {
      if (bonusRegente === bonusInimigo) return { empate: true, texto: 'Empate com bônus iguais: rolem de novo (LB p. 178).' };
      m = bonusRegente > bonusInimigo ? 0.5 : -0.5;
    }
    const linha = M.BATALHA.find((b) => (m > 0 ? m >= b.min && b.min >= 0 : b.min < 0 && m >= b.min));
    return { ...linha, vence: m > 0 };
  }

  /** Novo estado a partir de um domínio predefinido (js/dados/predefinidos.js). */
  function aplicarPredefinido(id, escolha) {
    const p = (G.predefinidos || []).find((x) => x.id === id);
    const e = estadoNovo();
    if (!p) return e;
    const s = JSON.parse(JSON.stringify(p.estado));
    Object.entries(s).forEach(([k, v]) => {
      if (k === 'identidade' || k === 'terreno') e[k] = { ...e[k], ...v };
      else e[k] = v;
    });
    if (p.escolha) p.escolha.aplicar(e, escolha != null ? escolha : p.escolha.opcoes[0].valor);
    e.construcoes = (e.construcoes || []).map((c) => ({ uid: uid(), ...c }));
    e.tropas = (e.tropas || []).map((u) => ({ uid: uid(), ...u }));
    e.predefinido = id;
    return e;
  }

  G.regras = {
    estadoNovo, calcular, rolar, sinal, lo, uid, treinoPorNivel, aplicarPredefinido,
    mudarPopularidade, mudarCorte, removerConstrucaoAleatoria, perderUnidades, adicionarTropas, mudarNivel, resultadoBatalha,
    porId: { TERRENO, CORTE, POP, PERICIA, CONSELHEIRO, CONSTRUCAO, UNIDADE, ACAO },
    ORDEM_POP, ORDEM_CORTE,
    _definirAleatorio: (f) => { aleatorio = f || Math.random; },
  };
})(typeof window !== 'undefined' ? window : globalThis);
