// Gera js/dados/gerado.js com o texto dos livros (capítulo de Domínios do livro
// básico e os trechos dos suplementos usados pelos domínios predefinidos).
// Uso: node ferramentas/gerar-dados.mjs [pasta-references]
// A pasta padrão é a da skill: ~/.claude/skills/ghanor/references
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REF = path.resolve(process.argv[2] || path.join(os.homedir(), '.claude', 'skills', 'ghanor', 'references'));
const ler = (rel) => fs.readFileSync(path.join(REF, rel), 'utf8').replace(/\r\n/g, '\n');

const cap = ler('livro-basico/14-dominios.md');
const lb1 = ler('suplementos/livro-das-buscas-1-por-um-punhado-de-prata.md');
const lb2 = ler('suplementos/livro-das-buscas-2-3-sementes.md');
const db1 = ler('suplementos/dragao-brasil-especial-1-herois.md');
const db2 = ler('suplementos/dragao-brasil-especial-2-mundo-regras.md');

const problemas = [];

/** Trecho que começa no título indicado e vai até o próximo título de nível igual ou maior. */
function secao(texto, titulo, { incluirTitulo = true } = {}) {
  const linhas = texto.split('\n');
  const i = linhas.findIndex((l) => l.startsWith(titulo));
  if (i < 0) { problemas.push('título não encontrado: ' + titulo); return ''; }
  const nivel = titulo.match(/^#+/)[0].length;
  let j = i + 1;
  while (j < linhas.length) {
    const m = linhas[j].match(/^(#+) /);
    if (m && m[1].length <= nivel) break;
    j++;
  }
  return linhas.slice(incluirTitulo ? i : i + 1, j).join('\n').trim();
}

/** Lista de subtítulos "### Nome (p. X)" dentro de um trecho, com o corpo de cada um. */
function entradas(trecho, nivel = 3) {
  const marca = '#'.repeat(nivel) + ' ';
  const out = [];
  let atual = null;
  for (const l of trecho.split('\n')) {
    if (l.startsWith(marca)) {
      if (atual) out.push(atual);
      const m = l.slice(marca.length).match(/^(.*?)\s*\(p\. ([\d–-]+)\)\s*$/);
      atual = { nome: m ? m[1] : l.slice(marca.length), pagina: m ? m[2] : '', corpo: [] };
    } else if (atual) atual.corpo.push(l);
  }
  if (atual) out.push(atual);
  return out.map((e) => ({ ...e, corpo: e.corpo.join('\n').trim() }));
}

// ---------- construções (Lista de Construções, p. 291–297) ----------
const construcoes = {};
for (const e of entradas(secao(cap, '## Lista de Construções'))) {
  const partes = e.corpo.split(/\n(?=\*Tabela 8-10:\*)/);
  const descricao = partes[0].replace(/^\*\(Na Tabela 8-10: "Guilda de artesãos"\.\)\*\s*/, '').trim();
  const resto = (partes[1] || '').trim();
  const m = resto.match(/^\*Tabela 8-10:\*\s*([^·]+?)\s*·\s*(\d+) LO\s*·\s*"([^"]+)"([^\n]*)/);
  if (!m) { problemas.push('linha da Tabela 8-10 não lida: ' + e.nome); continue; }
  const posLinha = m[4] || '';
  const div = posLinha.match(/\*\*Divergência:\*\*\s*(.+)$/);
  const extra = resto.slice(m[0].length).trim();
  construcoes[e.nome] = {
    pagina: e.pagina,
    descricao,
    tabela: { pericia: m[1].trim(), custo: Number(m[2]), beneficio: m[3] },
    divergencia: div ? div[1].trim() : '',
    extra,
  };
}
if (Object.keys(construcoes).length !== 80) problemas.push('esperava 80 construções, li ' + Object.keys(construcoes).length);

// ---------- eventos (p. 302–303) ----------
const eventos = {};
const listaEventos = secao(cap, '## Eventos Aleatórios');
for (const e of entradas(listaEventos)) {
  if (/^(Tabela 8-13|Lista de Eventos|Resumo dos Eventos)/.test(e.nome)) continue;
  eventos[e.nome] = { pagina: e.pagina, texto: e.corpo };
}

// ---------- capítulo inteiro, em seções "##", para a aba Regras ----------
const capitulo = [];
{
  const corpo = cap.split('\n');
  let atual = null;
  for (const l of corpo) {
    const m = l.match(/^## (.*)$/);
    if (m) {
      if (atual) capitulo.push(atual);
      const t = m[1].match(/^(.*?)\s*\((p\. [^)]+|compilação do conversor)\)\s*$/);
      atual = { titulo: t ? t[1] : m[1], pagina: t ? t[2] : '', texto: [] };
    } else if (atual) atual.texto.push(l);
  }
  if (atual) capitulo.push(atual);
  capitulo.forEach((s) => { s.texto = s.texto.join('\n').replace(/^-{3,}\s*$/gm, '').trim(); });
}

// ---------- suplementos ----------
const suplementos = {
  santaSicaria: secao(lb1, '### A Ilha de Santa Sicária como Domínio'),
  formulaDaPaz: secao(lb1, '### Fórmula Mágica da Paz'),
  pracaDaBeata: secao(lb1, '### Praça da Beata'),
  ruinas: secao(db1, '#### Domínio de Ruínas'),
  terrasDeAventura: secao(db2, '## Terras de Aventura', { incluirTitulo: false }).split('\n').slice(0, 1).join('\n'),
  corevan: secao(db2, '### Corevan'),
  kregald: secao(db2, '### Kregald'),
  fontine: secao(db2, '### Fontine'),
  gedevanBaronato: secao(lb2, '### Baronato de Gedevan'),
  gedevanHereot: secao(lb2, '### Castelo e Aldeia de Hereot'),
  gedevanEpilogo: (lb2.match(/- Imersa em tristeza, a baronesa[^\n]+/) || [''])[0],
};
for (const [k, v] of Object.entries(suplementos)) if (!v) problemas.push('trecho vazio: ' + k);

if (problemas.length) {
  console.error('Problemas:\n- ' + problemas.join('\n- '));
  process.exit(1);
}

const saida = '/* Gerado por ferramentas/gerar-dados.mjs a partir dos livros convertidos para Markdown. Não editar à mão.\n'
  + ' * Textos de A Lenda de Ghanor RPG, O Livro das Buscas e Dragão Brasil Especial Ghanor © Jambô Editora. */\n'
  + '(function (raiz) {\n  const G = raiz.GHANOR = raiz.GHANOR || {};\n  G.textos = '
  + JSON.stringify({ construcoes, eventos, capitulo, suplementos }, null, 1)
  + ';\n})(typeof window !== \'undefined\' ? window : globalThis);\n';
fs.mkdirSync(path.join(RAIZ, 'js', 'dados'), { recursive: true });
fs.writeFileSync(path.join(RAIZ, 'js', 'dados', 'gerado.js'), saida);
console.log('js/dados/gerado.js:', Math.round(saida.length / 1024), 'KB ·', Object.keys(construcoes).length, 'construções ·', Object.keys(eventos).length, 'eventos ·', capitulo.length, 'seções');
