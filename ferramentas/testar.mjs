// Testes do motor de regras com domínios conferidos à mão contra o livro.
// Uso: node ferramentas/testar.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const f of ['js/dados/gerado.js', 'js/dados/mecanica.js', 'js/dados/predefinidos.js', 'js/regras.js']) require(path.join(RAIZ, f));
const { regras: R, mecanica: M, textos: T, predefinidos: P } = globalThis.GHANOR;

let falhas = 0, total = 0;
const igual = (nome, obtido, esperado) => {
  total++;
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) { falhas++; console.log(`  FALHOU ${nome}: obtido ${JSON.stringify(obtido)}, esperado ${JSON.stringify(esperado)}`); }
};
const caso = (nome, fn) => { console.log('• ' + nome); fn(); };

caso('Dados: catálogo bate com o texto do livro', () => {
  igual('80 construções', M.CONSTRUCOES.length, 80);
  const nomes = new Set(Object.keys(T.construcoes));
  M.CONSTRUCOES.forEach((c) => {
    const tx = T.construcoes[c.nome];
    if (!tx) { igual('texto de ' + c.nome, 'ausente', 'presente'); return; }
    nomes.delete(c.nome);
    igual(c.nome + ' custo', c.custo, tx.tabela.custo);
    igual(c.nome + ' perícia', R.porId.PERICIA[c.pericia].nome, tx.tabela.pericia);
    igual(c.nome + ' benefício da tabela', c.beneficio, tx.tabela.beneficio);
    [...c.req, ...c.reqTabela].forEach((r) => igual(c.nome + ' requisito ' + r, !!R.porId.CONSTRUCAO[r], true));
  });
  igual('sem texto sobrando', [...nomes], []);
  M.UNIDADES.filter((u) => u.construcao).forEach((u) => igual(u.nome + ' construção', !!R.porId.CONSTRUCAO[u.construcao], true));
  igual('eventos cobrem 1–100', M.EVENTOS.reduce((s, ev) => s + ev.ate - ev.de + 1, 0), 100);
  M.EVENTOS.filter((ev) => ev.id !== 'nenhum').forEach((ev) => igual('texto do evento ' + ev.nome, !!T.eventos[ev.nome], true));
});

caso('Tabelas conferidas com o livro (LB p. 290–303)', () => {
  const T89 = Object.fromEntries(M.TERRENOS.map((t) => [t.id, [t.max, t.potencial]]));
  igual('Tabela 8-9', T89, { colinas: [5, 5], deserto: [4, 6], floresta: [4, 6], montanha: [3, 7], pantano: [3, 7], planicie: [6, 4], subterraneo: [2, 8] });
  igual('cortes: manutenção, mod., conselheiros, ações extras', M.CORTES.map((c) => [c.manutencao, c.mod, c.conselheiros, c.acoesExtra]), [[0, -2, 0, 0], [1, 0, 0, 0], [3, 0, 1, 0], [5, 0, 3, 1]]);
  igual('popularidade', M.POPULARIDADE.map((p) => p.mod), [-5, -2, 0, 1, 2]);
  igual('conselheiros', M.CONSELHEIROS.map((c) => c.pericia), ['religiao', 'guerra', 'nobreza', 'diplomacia', 'enganacao', 'sobrevivencia', 'misticismo', 'investigacao', 'atuacao']);
  igual('Tabela 8-11', M.UNIDADES.map((u) => [u.id, u.construcao, u.custo, u.manutencao, u.poder, u.desl, u.defesa, u.dano]), [
    ['camponeses', null, null, 0, 0.5, '9m', 10, '1d6'],
    ['milicia', 'campo-de-treinamento', 1, 0.25, 1, '9m', 16, '1d8+1'],
    ['bandidos', 'esconderijo', 2, 0.5, 1, '9m', 15, '2d6'],
    ['guardas', 'torre-de-guarnicao', 2, 0.5, 2, '6m', 19, '1d8+2'],
    ['arqueiros', 'pista-de-arquearia', 2, 0.5, 2, '9m', 15, '1d8'],
    ['caes-de-guerra', 'canil', 2, 0.25, 2, '15m', 14, '1d6+3'],
    ['cavaleiros', 'pista-de-justas', 6, 1, 5, '12m', 24, '1d8+3'],
  ]);
  igual('Tabela 8-12', M.IMPOSTOS.slice(1).map((i) => [i.baixos, i.medios, i.altos]), [['1', '1d3', '1d3+1'], ['1d3', '1d3+1', '2d4'], ['1d4', '2d4', '2d6'], ['1d6', '2d4+1', '2d6+2'], ['1d8', '2d6', '2d8+2'], ['1d10', '2d6+1', '2d10+2'], ['1d12', '2d8+1', '2d12+2']]);
  igual('Tabela 8-13', M.EVENTOS.map((ev) => `${ev.de}-${ev.ate}`).join(' '), '1-2 3-7 8-11 12-15 16-20 21-22 23-26 27-30 31-35 36-42 43-52 53-56 57-61 62-70 71-90 91-100');
  igual('batalhas: Poder e Guerra do inimigo', M.EVENTOS.filter((ev) => ev.batalha).map((ev) => [ev.id, ev.batalha.poder, ev.batalha.guerra]), [['invasores', '1d12×nivel', '2d6+10'], ['bandidos', '2d4+nivel', '2d4+5'], ['saqueadores', '1d8×nivel', '2d4+10']]);
  igual('batalhas: perdas', M.BATALHA.map((b) => [b.unidades, b.lo, !!b.construcao, !!b.nivel]), [[null, '+1d6', false, false], [null, null, false, false], ['1d3', null, false, false], ['1d3+1', '-2d6', false, false], ['1d4+1', '-3d6', true, false], ['2d4+1', '-4d6', true, true]]);
  igual('Poder por patamar', M.PODER_PATAMAR.map((p) => p.poder), [1, 2, 5, 10]);
  igual('perícias para resolver eventos', Object.fromEntries(M.EVENTOS.filter((ev) => ev.pericias.length).map((ev) => [ev.id, ev.pericias])), { monstro: ['sobrevivencia'], 'questao-diplomatica': ['diplomacia'], intriga: ['enganacao'], 'questao-de-justica': ['intuicao', 'investigacao'], corrupcao: ['intuicao', 'investigacao'], 'questao-comercial': ['diplomacia'] });
  const e = R.estadoNovo();
  e.nivel = 3;
  const cds = Object.fromEntries(R.calcular(e).acoes.filter((a) => a.cdValor != null).map((a) => [a.id, a.cdValor]));
  igual('CDs das ações no nível 3', cds, { 'aumentar-corte': 20, construir: 23, extorquir: 23, festival: 23, financas: 20, governar: 28, 'resolver-evento': 28 });
});

caso('Divergências entre descrição e tabela', () => {
  const e = R.estadoNovo();
  e.nivel = 2;
  e.construcoes = [{ id: 'masmorra' }, { id: 'templo' }, { id: 'catedral' }];
  let f = R.calcular(e);
  igual('masmorra pela descrição', f.construcoes[0].beneficio, '+2 na CD de suas habilidades (exceto magias)');
  igual('catedral pela descrição', f.construcoes[2].beneficio, 'Uma vez por dia, dobra os efeitos de uma de suas missas');
  igual('catedral anota a divergência', f.construcoes[2].notas.some((n) => /Livro diverge/.test(n)), true);
  e.opcoes.leitura = 'tabela';
  f = R.calcular(e);
  igual('masmorra pela tabela', f.construcoes[0].beneficio, '+2 na CD de habilidades de classe (exceto magias)');
  igual('catedral pela tabela', f.construcoes[2].beneficio, 'Dobra os efeitos de uma missa');
});

caso('Predefinidos não geram avisos', () => {
  P.forEach((p) => {
    const f = R.calcular(R.aplicarPredefinido(p.id));
    igual(p.id + ' avisos', f.avisos, []);
    (p.textos || []).forEach((k) => igual(p.id + ' texto ' + k, !!T.suplementos[k], true));
  });
});

caso('Ilha de Santa Sicária (LdB p. 28)', () => {
  const e = R.aplicarPredefinido('santa-sicaria');
  const f = R.calcular(e);
  igual('nível máximo 4 (pântano 3 + rio)', f.nivelMaximo, 4);
  igual('potencial mágico 7', f.potencialMagico, 7);
  igual('Fortificação 5', f.fortificacao, 5);
  igual('construções 2 de 3', [f.construcoesContam, f.maxConstrucoes], [2, 3]);
  igual('renda do porto', f.rendas.map((r) => r.dados), ['1d6']);
  igual('mod. ações: corte inexistente –2, popular +1', f.modAcoes, -1);
  igual('manutenção 0', f.manutencao, 0);
  igual('impostos médios no nível 1', f.impostos.medios, '1d3');
  igual('2 ações por turno', f.acoesPorTurno, 2);
  const g = f.acoes.find((a) => a.id === 'governar');
  igual('governar CD 24 e 10 LO', [g.cdValor, g.custoTexto], [24, '10 LO (5 × nível 2)']);
  const cr = R.aplicarPredefinido('santa-sicaria', 'Ilha de Santa Crysnia');
  igual('escolha do nome', cr.identidade.nome, 'Ilha de Santa Crysnia');
});

caso('Fortificação, rendas e leituras', () => {
  const e = R.estadoNovo();
  e.nivel = 5; e.terreno.principal = 'colinas';
  e.construcoes = ['forte', 'castelo', 'palicada', 'muralha', 'fazenda', 'celeiro', 'moinho', 'feira', 'mercado', 'posto-de-pedagio', 'estrada'].map((id) => ({ id }));
  let f = R.calcular(e);
  igual('forte+castelo (descrição) 5 + paliçada+muralha 5', f.fortificacao, 10);
  igual('fazenda com celeiro e moinho', f.rendas.find((r) => /Fazenda/.test(r.fonte)).dados, '1d8');
  igual('feira com mercado', f.rendas.find((r) => /Feira/.test(r.fonte)).dados, '1d8');
  igual('pedágio = nível, só altos', f.rendas.find((r) => /Pedágio/.test(r.fonte)), { fonte: 'Posto de Pedágio (só com impostos altos)', dados: '5', soAltos: true });
  e.opcoes.leitura = 'tabela';
  f = R.calcular(e);
  igual('forte+castelo (tabela) 10 + 5', f.fortificacao, 15);
  e.construcoes = [{ id: 'fazenda' }, { id: 'moinho' }];
  igual('fazenda com moinho', R.calcular(e).rendas[0].dados, '1d8–2');
  e.construcoes = [{ id: 'castelo' }];
  f = R.calcular(e);
  igual('castelo sem forte avisa', f.avisos.some((a) => /Castelo: Pré-requisito: forte/.test(a)), true);
  igual('castelo sem forte não dá Fortificação', f.fortificacao, 0);
});

caso('Terreno, raça e construções de terreno', () => {
  const e = R.estadoNovo();
  e.terreno.principal = 'floresta';
  igual('floresta 4', R.calcular(e).nivelMaximo, 4);
  e.terreno.racaRegente = 'elfo';
  igual('floresta élfica 6', R.calcular(e).nivelMaximo, 6);
  e.terreno.agua = true;
  igual('floresta élfica com rio 7', R.calcular(e).nivelMaximo, 7);
  e.terreno = { ...e.terreno, principal: 'subterraneo', racaRegente: 'anao', agua: false };
  igual('subterrâneo anão 6', R.calcular(e).nivelMaximo, 6);
  e.nivel = 3;
  e.construcoes = [{ id: 'mina' }];
  igual('mina no subterrâneo avisa pela descrição', R.calcular(e).avisos.length, 1);
  e.opcoes.leitura = 'tabela';
  igual('mina no subterrâneo vale pela tabela', R.calcular(e).avisos.length, 0);
  e.opcoes.leitura = 'descricao';
  e.construcoes.push({ id: 'povoado-afastado' });
  igual('povoado afastado libera a mina', R.calcular(e).avisos.length, 0);
  igual('mina –20% nos eventos', R.calcular(e).modEventos, -20);
  e.nivel = 9;
  igual('nível acima do máximo avisa', R.calcular(e).avisos.some((a) => /acima do máximo/.test(a)), true);
});

caso('Domínio místico (LB p. 300–301)', () => {
  const e = R.aplicarPredefinido('ruinas', 'biblioteca');
  e.tipo = 'mistico'; e.terreno.principal = 'colinas'; e.nivel = 2;
  let f = R.calcular(e);
  igual('biblioteca proibida em domínio místico', f.avisos.some((a) => /Biblioteca: Domínios místicos/.test(a)), true);
  igual('PM extra = nível²', f.pmExtra, 4);
  igual('renda = 1 LO por nível', f.rendas[0].dados, '2');
  igual('sem popularidade', f.pop, null);
  igual('nível máximo = potencial 5', f.nivelMaxDominio, 5);
  e.terreno.nivelDominioNormal = 3;
  igual('com domínio normal de nível 3: 5 – 3', R.calcular(e).nivelMaxDominio, 2);
  igual('mesmas ações divididas entre os dois domínios', R.calcular(e).info.some((x) => /divididas entre ambos \(LB p\. 301\)/.test(x)), true);
  e.terreno.elfico = true;
  igual('domínio élfico não reduz', R.calcular(e).nivelMaxDominio, 5);
  e.nivel = 1; e.terreno.nivelDominioNormal = 0;
  igual('sem domínio normal, sem o aviso das ações', R.calcular(e).info.some((x) => /divididas entre ambos/.test(x)), false);
});

caso('Corte, conselheiros e perícias do regente', () => {
  const e = R.estadoNovo();
  e.corte = 'rica';
  e.conselheiros = [{ id: 'castelao' }, { id: 'capitao-da-guarda' }, { id: 'menestrel' }];
  e.regente.nivel = 7;
  e.regente.pericias.nobreza = { bonus: 3, treinada: false };
  e.regente.pericias.guerra = { bonus: 9, treinada: true };
  e.popularidade = 'adorado';
  const f = R.calcular(e);
  igual('3 ações com corte rica', f.acoesPorTurno, 3);
  igual('manutenção 5', f.manutencao, 5);
  igual('castelão dá treino +4 no nível 7', f.pericias.nobreza.total, 7);
  igual('guerra já treinada: sem extra', f.pericias.guerra.total, 9);
  igual('governar: 7 + adorado 2', f.acoes.find((a) => a.id === 'governar').bonus, 9);
  e.conselheiros.push({ id: 'bispo' });
  igual('conselheiro a mais avisa', R.calcular(e).avisos.length, 1);
  e.construcoes = [{ id: 'banhos-publicos' }];
  e.conselheiros.pop();
  igual('banhos públicos +5 em governar', R.calcular(e).acoes.find((a) => a.id === 'governar').bonus, 14);
});

caso('Tropas e manutenção', () => {
  const e = R.estadoNovo();
  e.corte = 'comum';
  e.construcoes = [{ id: 'torre-de-guarnicao' }, { id: 'campo-de-treinamento' }];
  e.tropas = [{ id: 'guardas', qtd: 2 }, { id: 'milicia', qtd: 3 }];
  const f = R.calcular(e);
  igual('manutenção 3 + 2×0,5 + 3×0,25', f.manutencao, 4.75);
  igual('poder 2×2 + 3×1', f.poderTotal, 7);
  igual('unidades', f.totalUnidades, 5);
});

caso('Popularidade e revolta', () => {
  const e = R.estadoNovo();
  e.popularidade = 'impopular';
  R.mudarPopularidade(e, -2);
  igual('cai abaixo de odiado → revolta', [e.popularidade, e.revolta], ['odiado', true]);
  R.mudarPopularidade(e, 1);
  igual('volta a impopular → fim da revolta', [e.popularidade, e.revolta], ['impopular', false]);
  R.mudarPopularidade(e, 9);
  igual('teto adorado', e.popularidade, 'adorado');
});

caso('Dados e batalhas', () => {
  let k = 0;
  const seq = [0.99, 0, 0.5, 0.2];
  R._definirAleatorio(() => seq[k++ % seq.length]);
  igual('2d6+2 = 6+1+2', R.rolar('2d6+2').total, 9);
  k = 0;
  igual('1d6–2 com 6', R.rolar('1d6–2').total, 4);
  k = 0;
  igual('1d12×3 = 12+1+7', R.rolar('1d12×3').total, 20);
  igual('constante', R.rolar('3').total, 3);
  R._definirAleatorio();
  igual('vence por 10', R.resultadoBatalha(10, 0, 0).texto.startsWith('Vitória total'), true);
  igual('vence por 5', R.resultadoBatalha(7, 0, 0).texto, 'Vitória! Invasores repelidos.');
  igual('vence por 1', R.resultadoBatalha(1, 0, 0).unidades, '1d3');
  igual('perde por 1', R.resultadoBatalha(-1, 0, 0).unidades, '1d3+1');
  igual('perde por 5', R.resultadoBatalha(-5, 0, 0).unidades, '1d4+1');
  igual('perde por 10', R.resultadoBatalha(-10, 0, 0).nivel, true);
  igual('empate: maior bônus vence', R.resultadoBatalha(0, 8, 5).vence, true);
  igual('empate com bônus iguais', R.resultadoBatalha(0, 5, 5).empate, true);
  igual('empate cita a regra de testes opostos (LB p. 178)', /LB p\. 178/.test(R.resultadoBatalha(0, 5, 5).texto), true);
  igual('empate perdido pelo menor bônus', [R.resultadoBatalha(0, 3, 5).vence, R.resultadoBatalha(0, 3, 5).unidades], [false, '1d3+1']);
});

console.log(`\n${total - falhas}/${total} verificações passaram.`);
if (falhas) process.exit(1);
