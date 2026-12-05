# Ghanor Domínios

Editor de domínios de **A Lenda de Ghanor RPG**: monte o domínio do grupo, jogue os turnos de domínio com as regras do livro e baixe a **Ficha de Domínio em PDF editável**.

Comece de um domínio dos livros (como a Ilha de Santa Sicária, que pode voltar a se chamar Santa Crysnia) ou de um domínio do zero. Depois mude o que quiser: terreno, corte, conselheiros, popularidade, construções, tropas e tesouro. O app confere as regras do capítulo 8 do livro básico (LB p. 288–304) e avisa quando algo sai delas, sem bloquear: a palavra final é do mestre.

## Como usar

Abra o `index.html` num navegador atual (testado no Edge). Não precisa instalar nada nem ter internet: tudo, incluindo as fontes e o gerador de PDF, está dentro da pasta.

- Cada domínio fica salvo no próprio navegador. Dá para ter vários e trocar entre eles em **Domínios**.
- **Salvar** (no topo) baixa o domínio num arquivo `.json`; **Abrir** carrega esse arquivo, em qualquer computador.
- **PDF** leva à exportação: a página 1 tem os campos da Ficha de Domínio do livro (LB p. 335), preenchidos e editáveis em qualquer leitor de PDF. Se quiser, o PDF ganha páginas de anexo com a identidade do domínio, o resumo calculado, as ações com os bônus do regente, o texto completo das construções, as regras rápidas e o histórico de turnos.

## O que cobre

- **Domínios predefinidos**, escolhidos em Domínios:

  | Domínio | Fonte | Estatísticas |
  |---|---|---|
  | Domínio do zero | LB p. 288 | Do livro: nível 1, corte inexistente, Tolerado, sem tesouro |
  | Ilha de Santa Sicária / Santa Crysnia | LdB p. 28 | Do livro (aventura "Por um Punhado de Prata") |
  | Domínio de Ruínas (distinção arquimago) | DB p. 12 | Do livro, com a construção inicial à escolha |
  | Baronato de Gedevan | LdB p. 66 | **[Adição]**: o livro não dá números |
  | Corevan, Kregald e Fontine | DB p. 35–38 | **[Adição]**: o livro não dá números |

  Os marcados com [Adição] são domínios que os livros descrevem sem estatísticas de domínio. Os números são sugestão do app, tirada do texto, e devem ser combinados com o mestre. Como vêm de aventuras, eles ficam **escondidos** atrás do aviso "Para o mestre apenas. Se for um jogador, por favor, não clicar.", tanto em Domínios quanto em Regras.
- **Visão do domínio:** o domínio desenhado como um mapa em vetor. O terreno é o fundo do pergaminho, a corte fica no centro e cada construção tem um medalhão com ícone próprio, no "bairro" da perícia que a ergue. Muralha, paliçada, torres do forte e do castelo, estradas, rio, elemento místico, revolta e a guarnição aparecem quando o domínio os tem. Clicar num medalhão mostra o que a construção faz. O mesmo mapa vira uma página do PDF.
- **Domínio:** nome, regente, jogadores, lema, brasão, gentílico, localização, comunidades, descrição e notas; nível de 1 a 7, com população e impostos; domínio normal ou **místico** (LB p. 300–301); a opção de o grupo governar como um conselho, com um beneficiário por construção.
- **Terreno** (Tabela 8-9): nível máximo e potencial mágico, rio ou mar (+1 no nível máximo), elemento místico (+1 no potencial), regente elfo na floresta ou anão no subterrâneo (até 6). Para domínio místico, o desconto do domínio normal na mesma terra, menos para domínios élficos.
- **Corte e povo:** as quatro cortes com manutenção, modificador e ações extras; os sete conselheiros, que dão ao regente o treino na perícia deles (+2/+4/+6 pelo nível) só em ações de domínio; popularidade de Odiado a Adorado, com a revolta; tesouro em LO; Fortificação somada pelas construções.
- **Construções:** as 80 da Tabela 8-10, em árvore como no livro, com busca, filtro por perícia e a situação de cada uma (disponível, falta pré-requisito, terreno errado, proibida em domínio místico). O limite é 3 × nível. Cada construção mostra o texto completo do livro. Também dá para criar construções próprias (com Fortificação e renda), como a Fonte da Santa que Chora.
- **Tropas** (Tabela 8-11): as sete unidades com custo, manutenção, Poder, deslocamento, Defesa e dano, mais tropas próprias criadas pelo mestre.
- **Regente e ações:** bônus de cada perícia usada no domínio, o treino dos conselheiros, e a tabela das ações de domínio com teste, CD e custo já calculados.
- **Turno de domínio** guiado (LB p. 299–303), em três etapas, com tudo registrado:
  1. **Eventos:** 1d% na Tabela 8-13 a partir do nível 3, com Madeireira (–10%) e Mina (–20%); o Aqueduto rola duas vezes e você escolhe. O mestre também pode escolher o evento. Os eventos com 1d6 têm a sub-rolagem, e as consequências se aplicam com um clique. Bandidos e Corrupção ficam registrados até serem resolvidos. Invasores e Saqueadores abrem o painel de **batalha**: teste oposto de Guerra, diferença de Poder, Fortificação, aliados por patamar e a tabela de resultados.
  2. **Impostos:** baixos, médios ou altos, rendas das construções (Feira, Mercado, Fazenda, Porto, Posto de Pedágio…), ajustes de eventos e a volta da caravana. Depois a manutenção: corte não paga cai uma categoria e dá –5 nas ações; unidade não paga é perdida.
  3. **Ações:** todas as do livro (Construir, Governar, Festival, Extorquir, Finanças, Aumentar Corte, Convocar Camponeses, Recrutar Tropas, Resolver Evento, Criar Caravana), mais uma ação livre. O app cobra o custo, rola o d20 (ou usa o seu) e aplica o resultado. Enfrentar os Bandidos é uma ação que abre a batalha, em qualquer turno em que eles ainda estejam à solta.

  No fim do turno, os camponeses vão embora, os bandidos tiram popularidade e a revolta destrói uma construção. **Desfazer o turno inteiro** devolve o domínio a como estava antes.
- **Ajustes rápidos** para o que o mestre decidir: popularidade, corte e nível ±1, perder construção ou unidade aleatória, somar ao tesouro.
- **Regras:** o capítulo 8 inteiro do livro básico, com busca, e os trechos dos suplementos usados pelos domínios predefinidos.

## Limites desta versão

- O app não decide nada que o livro deixa com o mestre: o que o emissário da Questão Diplomática exige, se um domínio místico pode passar do nível 7, ou se um domínio conquistado já vem com construções. Ele mostra o texto e deixa editar.
- Os benefícios das construções para o personagem (+2 em Diplomacia, um poder de clérigo, +3 PM…) aparecem na ficha e no PDF, mas não são levados para a ficha de personagem. Para isso, use o [Ghanor Fichas](https://github.com/rickpigeon/ghanor-fichas).
- O combate em massa da Dragão Brasil não está aqui: as batalhas seguem a regra simplificada do livro básico (LB p. 303).

## Decisões sobre contradições do livro

A Tabela 8-10 e a descrição de algumas construções dizem coisas diferentes. O app usa a **descrição** por padrão e permite trocar para a tabela em Exportar. Cada construção afetada mostra as duas versões.

| Construção | Descrição (padrão) | Tabela 8-10 |
|---|---|---|
| Aqueduto | Rola duas vezes os eventos aleatórios | Rola duas vezes "encontros aleatórios" |
| Castelo | O Forte passa a dar Fortificação +5 | +10 |
| Docas | Um poder de bucaneiro | Audácia +1 e em ataques |
| Estrebaria | Cavalo de guerra veterano | "Recebe montaria" |
| Mina | Só montanha | Montanha ou subterrâneo |
| Poço de Piche | +2 na CD de preparados e venenos | "Bônus em alquímicos" |
| Posto de Pedágio | +1 LO por nível com impostos altos | "Aumenta ganho de impostos altos" |
| Quarto Luxuoso | +3 PV | +5 PV |
| Sala de Mapas | Ação de movimento extra no 1º turno | Trocar de posição na iniciativa |
| Sede de Guilda (na tabela, "Guilda de artesãos") | Uma melhoria no início de cada aventura, até quatro | Uma melhoria por aventura |
| Arena Clandestina | Ataque Furtivo +1d6 (cumulativo) | "Ganha Ataque Furtivo" |
| Torre de Estudos | Aprende uma magia arcana | Um poder de mago |
| Masmorra | +2 na CD de suas habilidades (exceto magias) | +2 na CD de habilidades de classe |
| Catedral | Uma vez por dia, dobra os efeitos de uma missa | Dobra os efeitos de uma missa |

Outras escolhas:

| Ponto | O que o app faz |
|---|---|
| Algumas construções aparecem recuadas na tabela sob outra (Universidade sob Biblioteca, Sala do Trono sob Forte…), mas a descrição não pede pré-requisito | Só exige o que a descrição pede; o recuo vira uma observação |
| Empate no teste oposto de Guerra | Vence quem tem o maior bônus; com bônus iguais, rola de novo (LB p. 178) |
| A ficha oficial não tem campo de tesouro | O PDF ganha um campo Tesouro |
| Bandidos: a batalha é uma ação de domínio do regente | Usa a Guerra com o treino do conselheiro e os modificadores de ação; a Fortificação, que defende de ataques, começa em 0 (editável) |
| Invasores e Saqueadores: batalhas que acontecem sozinhas, sem ação | Guerra do regente sem conselheiro, mais a Fortificação |
| Domínio místico não tem população | Não permite Convocar Camponeses |
| Renda de construções repetidas e revolta | O livro não diz: Feira e Fazenda rendem uma vez; Porto, Madeireira e Mina, por cópia. Na revolta, só os impostos caem a 0 |
| Pré-requisitos, terreno e limite de construções | Viram avisos, não bloqueios, na edição livre. Na ação Construir do turno, o app exige o pré-requisito |

## Para quem mexe no código

Site estático, sem etapa de build e sem dependências externas. Os scripts são clássicos (não módulos) para funcionar abrindo o arquivo direto do disco.

```
index.html
css/estilo.css             estilo da interface
css/fontes.css             fontes embutidas (gerado)
js/app.js                  a interface: seções, painel, turno de domínio, regras e exportação
js/regras.js               motor de regras: recebe o domínio e devolve tudo calculado
js/visao.js                a visão do domínio: o mapa em SVG e a página do PDF
js/dados/icones.js         os ícones em vetor de construções, terrenos, cortes e tropas
js/pdf.js                  desenha a Ficha de Domínio com campos editáveis e o anexo (pdf-lib)
js/dados/gerado.js         texto dos livros convertido (gerado; não editar à mão)
js/dados/mecanica.js       mecânica escrita à mão: terrenos, cortes, construções, unidades, ações, eventos
js/dados/predefinidos.js   os domínios prontos
js/vendor/pdf-lib.min.js   pdf-lib 1.17.1
assets/fontes/             Cinzel e Alegreya Sans
exemplos/                  PDFs de exemplo gerados pelos testes
ferramentas/               geradores e testes (Node 18+)
```

Comandos (na pasta do projeto):

```sh
node ferramentas/testar.mjs               # testes do motor de regras
node ferramentas/testar-pdf.mjs [pasta]   # gera os PDFs de exemplo (padrão: exemplos/)
node ferramentas/gerar-dados.mjs <pasta>  # refaz js/dados/gerado.js a partir dos livros em Markdown
node ferramentas/embutir-fontes.mjs       # refaz css/fontes.css a partir de assets/fontes/
```

`gerar-dados.mjs` lê os livros convertidos para Markdown (pasta `references` com `livro-basico/` e `suplementos/`), que não fazem parte deste repositório.

## Créditos

- *A Lenda de Ghanor RPG*, *O Livro das Buscas* e *Dragão Brasil Especial Ghanor* © Jambô Editora e Nerdcast. Os textos de regras reproduzidos aqui pertencem aos autores; este é um projeto de fã, sem fins comerciais.
- [pdf-lib](https://github.com/Hopding/pdf-lib), licença MIT (`js/vendor/pdf-lib-LICENSE.md`).
- Fontes Cinzel e Alegreya Sans, SIL Open Font License 1.1 (`assets/fontes/`).
