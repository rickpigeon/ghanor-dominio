// Gera PDFs de exemplo para conferir a ficha e os anexos.
// Uso: node ferramentas/testar-pdf.mjs [pasta-de-saida]   (padrão: exemplos/)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.PDFLib = require(path.join(RAIZ, 'js/vendor/pdf-lib.min.js'));
for (const f of ['js/dados/gerado.js', 'js/dados/mecanica.js', 'js/dados/predefinidos.js', 'js/regras.js', 'js/dados/icones.js', 'js/visao.js', 'js/pdf.js']) if (fs.existsSync(path.join(RAIZ, f))) require(path.join(RAIZ, f));
const { regras: R, pdf: P } = globalThis.GHANOR;
const saida = process.argv[2] || path.join(RAIZ, 'exemplos');
fs.mkdirSync(saida, { recursive: true });

const erros = [];
async function gerar(nome, e, opcoes) {
  const f = R.calcular(e);
  const { bytes, paginas } = await P.gerarPDF(f, e, opcoes);
  const arq = path.join(saida, nome);
  fs.writeFileSync(arq, bytes);
  const doc = await globalThis.PDFLib.PDFDocument.load(bytes);
  const form = doc.getForm();
  console.log(`${nome}: ${paginas} página(s), ${Math.round(bytes.length / 1024)} KB, ${form.getFields().length} campos`);
  return { f, form };
}

// 1) Santa Sicária: ficha oficial do LdB p. 28
{
  const e = R.aplicarPredefinido('santa-sicaria');
  e.identidade.jogador = 'Mesa de quinta';
  e.regente.nivel = 4;
  e.regente.pericias.nobreza = { bonus: 5, treinada: true };
  e.historico = [{ numero: 1, data: 'Após "Por um Punhado de Prata"', resumo: 'Impostos médios', log: ['Sem eventos (nível 1).', 'Impostos médios: 1d3 = 2 LO; Porto 1d6 = 4 LO.', 'Governar: Nobreza 18 + 4 = 22 contra CD 24: falhou (10 LO gastos).'] }];
  const { form } = await gerar('exemplo-santa-sicaria.pdf', e, { regras: true });
  const nome = form.getTextField('Domínio').getText();
  const fort = form.getTextField('Fortificação').getText();
  const pop = form.getCheckBox('Popularidade Popular').isChecked();
  if (nome !== 'Ilha de Santa Sicária') erros.push('nome do domínio: ' + nome);
  if (fort !== '5') erros.push('fortificação: ' + fort);
  if (!pop) erros.push('popularidade popular desmarcada');
  if (form.getTextField('Construção 2').getText() !== 'Fonte da Santa que Chora') erros.push('Fonte ausente');
}

// 2) Fontine: muitas construções e tropas, todos os anexos
{
  const e = R.aplicarPredefinido('fontine');
  e.construcoes.push({ uid: 'x', id: 'bazar' });
  await gerar('exemplo-fontine.pdf', e, { regras: true });
}

// 3) Domínio místico com mais de 15 construções e 6 tropas (transborda para o anexo)
{
  const e = R.estadoNovo();
  e.identidade.nome = 'Torre de Cristal';
  e.tipo = 'mistico'; e.nivel = 7; e.terreno.principal = 'subterraneo'; e.terreno.elementoMistico = true;
  e.corte = 'rica'; e.conselheiros = [{ id: 'mago-da-corte' }, { id: 'bispo' }, { id: 'castelao' }];
  ['abadia', 'capela', 'relicario', 'mosteiro', 'santuario', 'bosque-sagrado', 'circulo-de-pedras', 'templo', 'altar', 'catedral', 'estante-de-pergaminhos', 'poco-de-adivinhacao', 'salao-dos-misterios', 'pedra-de-maldicoes', 'sala-de-meditacao', 'torre-de-estudos', 'arena-arcana', 'camara-mistica'].forEach((id) => e.construcoes.push({ id }));
  e.tropas = [{ id: 'guardas', qtd: 1 }, { id: 'milicia', qtd: 1 }, { id: 'arqueiros', qtd: 1 }, { id: 'cavaleiros', qtd: 1 }, { id: 'caes-de-guerra', qtd: 2 }, { id: null, nome: 'Golens de cristal', qtd: 1, manutencao: 1, poder: 4, desl: '6m', defesa: 22, dano: '2d8' }];
  const { form } = await gerar('exemplo-mistico.pdf', e, {});
  if (!/no anexo/.test(form.getTextField('Construção 15').getText())) erros.push('transbordo de construções');
  if (form.getCheckBox('Popularidade Tolerado').isChecked()) erros.push('místico marcou popularidade');
}

if (erros.length) { console.log('FALHOU:', erros.join('; ')); process.exit(1); }
console.log('ok');
