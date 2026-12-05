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
  e.terreno.elfico = true;
  igual('domínio élfico não reduz', R.calcular(e).nivelMaxDominio, 5);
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
});

console.log(`\n${total - falhas}/${total} verificações passaram.`);
if (falhas) process.exit(1);
