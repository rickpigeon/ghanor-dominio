/*
 * Mecânica de domínios escrita à mão a partir de A Lenda de Ghanor RPG, cap. 8 (LB p. 288–304).
 * O texto literal das construções e dos eventos fica em gerado.js; aqui ficam números,
 * pré-requisitos e efeitos que o motor de regras calcula.
 */
(function (raiz) {
  const G = raiz.GHANOR = raiz.GHANOR || {};

  // Tabela 8-9 (LB p. 290). maxRaca: nível máximo para regente elfo (floresta) ou anão (subterrâneo).
  const TERRENOS = [
    { id: 'colinas', nome: 'Colinas', max: 5, potencial: 5 },
    { id: 'deserto', nome: 'Deserto', max: 4, potencial: 6 },
    { id: 'floresta', nome: 'Floresta', max: 4, potencial: 6, maxRaca: { raca: 'elfo', max: 6 } },
    { id: 'montanha', nome: 'Montanha', max: 3, potencial: 7 },
    { id: 'pantano', nome: 'Pântano', max: 3, potencial: 7 },
    { id: 'planicie', nome: 'Planície', max: 6, potencial: 4 },
    { id: 'subterraneo', nome: 'Subterrâneo', max: 2, potencial: 8, maxRaca: { raca: 'anao', max: 6 } },
  ];

  // Corte (LB p. 290)
  const CORTES = [
    { id: 'inexistente', nome: 'Inexistente', manutencao: 0, mod: -2, conselheiros: 0, acoesExtra: 0, efeito: '–2 em ações de domínio', texto: 'Você governa o domínio onde e quando consegue — nos fundos de uma taverna, em cima de uma carroça...' },
    { id: 'pobre', nome: 'Pobre', manutencao: 1, mod: 0, conselheiros: 0, acoesExtra: 0, efeito: 'Sem modificadores', texto: 'Base de operações equivalente a um salão, com alguns servos (criado, cozinheiro, escriba).' },
    { id: 'comum', nome: 'Comum', manutencao: 3, mod: 0, conselheiros: 1, acoesExtra: 0, efeito: 'Fornece um conselheiro', texto: 'Estrutura completa, com salas de audiência, escritórios e diversos servos. Pode sediar reuniões, cerimônias e eventuais bailes.' },
    { id: 'rica', nome: 'Rica', manutencao: 5, mod: 0, conselheiros: 3, acoesExtra: 1, efeito: 'Fornece três conselheiros e uma ação de domínio extra por turno', texto: 'Uma rede de prédios espalhados pelo domínio, com um exército de servos e sua própria burocracia.' },
  ];

  // Popularidade, da menor para a maior (LB p. 290)
  const POPULARIDADE = [
    { id: 'odiado', nome: 'Odiado', mod: -5, efeito: '–5 em ações de domínio e pode sofrer uma revolta' },
    { id: 'impopular', nome: 'Impopular', mod: -2, efeito: '–2 em ações de domínio' },
    { id: 'tolerado', nome: 'Tolerado', mod: 0, efeito: 'Sem modificador' },
    { id: 'popular', nome: 'Popular', mod: 1, efeito: '+1 em ações de domínio' },
    { id: 'adorado', nome: 'Adorado', mod: 2, efeito: '+2 em ações de domínio' },
  ];

  // Perícias usadas em ações de domínio, eventos e batalhas
  const PERICIAS = [
    { id: 'nobreza', nome: 'Nobreza', atr: 'Int' },
    { id: 'guerra', nome: 'Guerra', atr: 'Int' },
    { id: 'enganacao', nome: 'Enganação', atr: 'Car' },
    { id: 'religiao', nome: 'Religião', atr: 'Sab' },
    { id: 'misticismo', nome: 'Misticismo', atr: 'Int' },
    { id: 'diplomacia', nome: 'Diplomacia', atr: 'Car' },
    { id: 'intimidacao', nome: 'Intimidação', atr: 'Car' },
    { id: 'atuacao', nome: 'Atuação', atr: 'Car' },
    { id: 'intuicao', nome: 'Intuição', atr: 'Sab' },
    { id: 'investigacao', nome: 'Investigação', atr: 'Int' },
    { id: 'sobrevivencia', nome: 'Sobrevivência', atr: 'Sab' },
  ];

  // Conselheiros (LB p. 290)
  const CONSELHEIROS = [
    { id: 'bispo', nome: 'Bispo', pericia: 'religiao' },
    { id: 'capitao-da-guarda', nome: 'Capitão da guarda', pericia: 'guerra' },
    { id: 'castelao', nome: 'Castelão', pericia: 'nobreza' },
    { id: 'embaixador', nome: 'Embaixador', pericia: 'diplomacia' },
    { id: 'espiao', nome: 'Espião', pericia: 'enganacao' },
    { id: 'falcoeiro', nome: 'Falcoeiro', pericia: 'sobrevivencia' },
    { id: 'mago-da-corte', nome: 'Mago da corte', pericia: 'misticismo' },
    { id: 'magistrado', nome: 'Magistrado', pericia: 'investigacao' },
    { id: 'menestrel', nome: 'Menestrel', pericia: 'atuacao' },
  ];

  /*
   * Construções (Tabela 8-10, LB p. 292–293, e Lista de Construções, p. 291–297).
   * req: pré-requisito escrito na descrição. reqTabela: dependência que só aparece pelo recuo na tabela.
   * pai: onde a construção aparece recuada na tabela (para desenhar a árvore).
   * desc: resumo da descrição quando ela diverge da tabela (a leitura padrão do app é a descrição).
   */
  const C = (id, nome, pericia, custo, beneficio, extra) => ({ id, nome, pericia, custo, beneficio, req: [], reqTabela: [], pai: null, ...(extra || {}) });
  const CONSTRUCOES = [
    // Nobreza
    C('adega', 'Adega', 'nobreza', 4, '+3 pontos de mana'),
    C('aqueduto', 'Aqueduto', 'nobreza', 15, 'Rola duas vezes para encontros aleatórios e escolhe o melhor', { desc: 'Rola duas vezes os eventos aleatórios e escolhe uma delas' }),
    C('banhos-publicos', 'Banhos Públicos', 'nobreza', 7, '+5 em testes de governar'),
    C('biblioteca', 'Biblioteca', 'nobreza', 10, 'Torna-se treinado em uma perícia'),
    C('universidade', 'Universidade', 'nobreza', 25, 'Ganha um poder geral', { pai: 'biblioteca', reqTabela: ['biblioteca'] }),
    C('botica', 'Botica', 'nobreza', 3, '+1 em Fortitude'),
    C('cabana-de-caca', 'Cabana de Caça', 'nobreza', 2, 'Dano de Marca da Presa aumenta em um passo'),
    C('cadafalso', 'Cadafalso', 'nobreza', 1, '+2 em Intimidação'),
    C('campo-de-treinamento', 'Campo de Treinamento', 'nobreza', 2, 'Recruta milícia'),
    C('corte-de-lei', 'Corte de Lei', 'nobreza', 5, 'Rola dois dados em testes de resistência contra efeitos mentais'),
    C('curtume', 'Curtume', 'nobreza', 4, '+2 na Defesa de capangas'),
    C('estatua', 'Estátua', 'nobreza', 2, 'Aumenta gasto máximo de PM em +1'),
    C('estrada', 'Estrada', 'nobreza', 10, '+2 em Iniciativa'),
    C('estalagem', 'Estalagem', 'nobreza', 8, 'Uma ação padrão adicional, uma vez por aventura', { req: ['estrada'] }),
    C('fazenda', 'Fazenda', 'nobreza', 2, '+1d6–2 LO por turno'),
    C('celeiro', 'Celeiro', 'nobreza', 3, 'Elimina penalidade no ganho da fazenda', { pai: 'fazenda', req: ['fazenda'] }),
    C('moinho', 'Moinho', 'nobreza', 5, 'Muda dado de ganho da fazenda para d8', { pai: 'fazenda', req: ['fazenda'] }),
    C('feira', 'Feira', 'nobreza', 5, '+1d4 LO por turno'),
    C('mercado', 'Mercado', 'nobreza', 10, 'Muda ganho da feira para 1d8 LO', { pai: 'feira', req: ['feira'] }),
    C('forja', 'Forja', 'nobreza', 6, '+1 no dano de capangas'),
    C('forte', 'Forte', 'nobreza', 10, 'Fortificação +2'),
    C('armorial', 'Armorial', 'nobreza', 3, 'Diminui custo de Orgulho em –1 PM', { pai: 'forte', req: ['forte'] }),
    C('castelo', 'Castelo', 'nobreza', 25, 'Muda fortificação do castelo para +10', { pai: 'forte', req: ['forte'], desc: 'Muda o bônus de Fortificação do forte para +5' }),
    C('ordem-de-cavalaria', 'Ordem de Cavalaria', 'nobreza', 20, 'Diminui custo de Baluarte em –1 PM', { pai: 'forte', req: ['forte'] }),
    C('sala-do-trono', 'Sala do Trono', 'nobreza', 5, '+2 em Diplomacia', { pai: 'forte', reqTabela: ['forte'] }),
    C('madeireira', 'Madeireira', 'nobreza', 15, '+1d8 LO, –10% em eventos, apenas florestas', { terreno: ['floresta'] }),
    C('masmorra', 'Masmorra', 'nobreza', 20, '+2 na CD de habilidades de classe (exceto magias)', { desc: '+2 na CD de suas habilidades (exceto magias)' }),
    C('mina', 'Mina', 'nobreza', 20, '+1d12 LO, –20% em eventos, apenas montanhas e subterrâneos', { terreno: ['montanha'], terrenoTabela: ['montanha', 'subterraneo'] }),
    C('obra-de-arte', 'Obra de Arte', 'nobreza', 3, '+1 em Vontade'),
    C('oficina', 'Oficina', 'nobreza', 2, '+2 em Ofício'),
    C('sede-de-guilda', 'Sede de Guilda', 'nobreza', 15, 'Adiciona uma melhoria a um item, uma vez por aventura', { pai: 'oficina', req: ['oficina'], nomeTabela: 'Guilda de artesãos', desc: 'No início de cada aventura, um item recebe uma melhoria (exceto de mortífice), até um máximo de quatro' }),
    C('palacio', 'Palácio', 'nobreza', 100, 'Aumenta limite de parceiros em +1'),
    C('palicada', 'Paliçada', 'nobreza', 4, 'Fortificação +2'),
    C('muralha', 'Muralha', 'nobreza', 10, 'Muda fortificação da paliçada para +5', { pai: 'palicada', reqTabela: ['palicada'] }),
    C('poco-de-piche', 'Poço de Piche', 'nobreza', 6, 'Bônus em alquímicos, apenas pântanos', { terreno: ['pantano'], desc: '+2 na CD de preparados e venenos (apenas pântanos)' }),
    C('porto', 'Porto', 'nobreza', 10, 'Ganha 1d6 LO por turno'),
    C('docas', 'Docas', 'nobreza', 4, 'Bônus de Audácia aumenta em +1 e pode ser usado em ataques', { pai: 'porto', reqTabela: ['porto'], desc: 'Você recebe um poder de bucaneiro' }),
    C('povoado-afastado', 'Povoado Afastado', 'nobreza', 4, 'Permite uma construção de outro terreno'),
    C('quarto-luxuoso', 'Quarto Luxuoso', 'nobreza', 2, '+5 pontos de vida', { desc: '+3 pontos de vida' }),
    C('torre-de-vigia', 'Torre de Vigia', 'nobreza', 2, '+2 em Percepção'),
    // Guerra
    C('canil', 'Canil', 'guerra', 4, 'Recruta cães de guerra'),
    C('estrebaria', 'Estrebaria', 'guerra', 10, 'Recebe montaria', { desc: 'Recebe um cavalo de guerra veterano (ou melhora o que já tem)' }),
    C('pista-de-justas', 'Pista de Justas', 'guerra', 10, 'Recruta cavaleiros', { pai: 'estrebaria', reqTabela: ['estrebaria'] }),
    C('patio-de-treinamento', 'Pátio de Treinamento', 'guerra', 6, '+1 em testes de ataque (ou uma proficiência)'),
    C('licas', 'Liças', 'guerra', 2, 'Aumenta bônus de Fúria em +1', { pai: 'patio-de-treinamento', req: ['patio-de-treinamento'] }),
    C('salao-de-guerreiros', 'Salão de Guerreiros', 'guerra', 4, '+1 ponto de dano por dado de Ataque Disciplinado', { pai: 'patio-de-treinamento', reqTabela: ['patio-de-treinamento'] }),
    C('pista-de-arquearia', 'Pista de Arquearia', 'guerra', 2, 'Recruta arqueiros'),
    C('posto-de-pedagio', 'Posto de Pedágio', 'guerra', 2, 'Aumenta ganho de impostos altos (requisito adicional: estradas)', { req: ['estrada'], desc: '+1 LO por nível do domínio quando cobra impostos altos' }),
    C('sala-de-mapas', 'Sala de Mapas', 'guerra', 8, 'Troca de posição na iniciativa com um aliado', { desc: 'Uma ação de movimento extra no primeiro turno de cada combate' }),
    C('torre-de-guarnicao', 'Torre de Guarnição', 'guerra', 5, 'Recruta guardas'),
    // Enganação
    C('bazar', 'Bazar', 'enganacao', 5, '+10% ao negociar itens comuns'),
    C('caravancara', 'Caravançará', 'enganacao', 10, 'Cria caravanas (requisito adicional: estradas)', { pai: 'bazar', req: ['bazar', 'estrada'] }),
    C('emporio', 'Empório', 'enganacao', 10, '+10% ao negociar um item especial, uma vez por aventura', { pai: 'bazar', req: ['bazar'] }),
    C('esconderijo', 'Esconderijo', 'enganacao', 8, 'Recruta bandidos'),
    C('taverna', 'Taverna', 'enganacao', 10, 'Interrogar como ação livre, uma vez por aventura'),
    C('antro-de-jogatina', 'Antro de Jogatina', 'enganacao', 10, '+2 em Enganação', { pai: 'taverna', req: ['taverna'] }),
    C('arena-clandestina', 'Arena Clandestina', 'enganacao', 15, 'Ganha Ataque Furtivo', { pai: 'taverna', req: ['taverna'], desc: 'Ataque Furtivo +1d6 (cumulativo)' }),
    C('casa-de-prazeres', 'Casa de Prazeres', 'enganacao', 10, 'Recebe um favor, uma vez por aventura', { pai: 'taverna', req: ['taverna'] }),
    C('palco', 'Palco', 'enganacao', 4, '+2 em Atuação', { pai: 'taverna', reqTabela: ['taverna'] }),
    C('trupe-de-malabaristas', 'Trupe de Malabaristas', 'enganacao', 4, '+1 em Reflexos'),
    // Religião
    C('abadia', 'Abadia', 'religiao', 12, 'Aprende uma magia divina'),
    C('capela', 'Capela', 'religiao', 5, '+2 em Religião'),
    C('relicario', 'Relicário', 'religiao', 8, '+5 num teste de resistência, uma vez por aventura', { pai: 'capela', req: ['capela'] }),
    C('mosteiro', 'Mosteiro', 'religiao', 15, '+3 pontos de mana (apenas para conjuradores divinos)'),
    C('santuario', 'Santuário', 'religiao', 4, 'Fornece um poder de druida'),
    C('bosque-sagrado', 'Bosque Sagrado', 'religiao', 5, 'Um companheiro animal não conta no limite de parceiros', { pai: 'santuario', req: ['santuario'] }),
    C('circulo-de-pedras', 'Círculo de Pedras', 'religiao', 10, 'Aumenta bônus de atributo de Forma selvagem em +2', { pai: 'santuario', req: ['santuario'] }),
    C('templo', 'Templo', 'religiao', 15, 'Fornece um poder de clérigo'),
    C('altar', 'Altar', 'religiao', 3, 'Canalizar energia aumenta para d8', { pai: 'templo', req: ['templo'] }),
    C('catedral', 'Catedral', 'religiao', 20, 'Dobra os efeitos de uma missa', { pai: 'templo', req: ['templo'], desc: 'Uma vez por dia, dobra os efeitos de uma de suas missas' }),
    // Misticismo
    C('estante-de-pergaminhos', 'Estante de Pergaminhos', 'misticismo', 12, 'Aprende uma magia arcana'),
    C('poco-de-adivinhacao', 'Poço de Adivinhação', 'misticismo', 10, 'Rola 2d20 num teste e usa o melhor, uma vez por aventura'),
    C('salao-dos-misterios', 'Salão dos Mistérios', 'misticismo', 15, '+2 em Misticismo'),
    C('pedra-de-maldicoes', 'Pedra de Maldições', 'misticismo', 6, 'Alvo sofre –5 em sua próxima resistência, uma vez por aventura', { pai: 'salao-dos-misterios', req: ['salao-dos-misterios'] }),
    C('sala-de-meditacao', 'Sala de Meditação', 'misticismo', 5, '+3 pontos de mana (apenas para conjuradores arcanos)'),
    C('torre-de-estudos', 'Torre de Estudos', 'misticismo', 10, 'Fornece um poder de mago', { desc: 'Aprende uma magia arcana de sua lista' }),
    C('arena-arcana', 'Arena Arcana', 'misticismo', 6, '+1 ponto de dano por dado de Raio Arcano', { pai: 'torre-de-estudos', req: ['salao-dos-misterios'], reqTabela: ['torre-de-estudos'] }),
    C('camara-mistica', 'Câmara Mística', 'misticismo', 15, 'Pode usar um poder de aprimoramento, uma vez por aventura', { pai: 'torre-de-estudos', req: ['torre-de-estudos'] }),
    C('circulo-de-poder', 'Círculo de Poder', 'misticismo', 10, '+1 na CD de magias arcanas', { pai: 'torre-de-estudos', reqTabela: ['torre-de-estudos'] }),
    C('linhas-misticas', 'Linhas Místicas', 'misticismo', 25, 'Recuperação de PM aumenta em +1/nível', { pai: 'circulo-de-poder', reqTabela: ['circulo-de-poder'] }),
  ];

  // Tabela 8-11 (LB p. 298). Camponeses vêm da ação Convocar Camponeses.
  const UNIDADES = [
    { id: 'camponeses', nome: 'Camponeses', construcao: null, custo: null, manutencao: 0, poder: 0.5, desl: '9m', defesa: 10, dano: '1d6', nota: 'Só pela ação Convocar Camponeses; ficam até o fim do turno.' },
    { id: 'milicia', nome: 'Milícia', construcao: 'campo-de-treinamento', custo: 1, manutencao: 0.25, poder: 1, desl: '9m', defesa: 16, dano: '1d8+1' },
    { id: 'bandidos', nome: 'Bandidos', construcao: 'esconderijo', custo: 2, manutencao: 0.5, poder: 1, desl: '9m', defesa: 15, dano: '2d6' },
    { id: 'guardas', nome: 'Guardas', construcao: 'torre-de-guarnicao', custo: 2, manutencao: 0.5, poder: 2, desl: '6m', defesa: 19, dano: '1d8+2' },
    { id: 'arqueiros', nome: 'Arqueiros', construcao: 'pista-de-arquearia', custo: 2, manutencao: 0.5, poder: 2, desl: '9m', defesa: 15, dano: '1d8', nota: 'Podem causar dano a criaturas em alcance médio.' },
    { id: 'caes-de-guerra', nome: 'Cães de guerra', construcao: 'canil', custo: 2, manutencao: 0.25, poder: 2, desl: '15m', defesa: 14, dano: '1d6+3' },
    { id: 'cavaleiros', nome: 'Cavaleiros', construcao: 'pista-de-justas', custo: 6, manutencao: 1, poder: 5, desl: '12m', defesa: 24, dano: '1d8+3', nota: 'Se causarem dano na mesma rodada em que ficarem adjacentes ao alvo, causam +1d8.' },
  ];

  // Tabela 8-12: Impostos (LB p. 299)
  const IMPOSTOS = [
    { nivel: 0, nome: 'Ermos', baixos: null, medios: null, altos: null },
    { nivel: 1, nome: 'Aldeia', baixos: '1', medios: '1d3', altos: '1d3+1' },
    { nivel: 2, nome: 'Vilarejo', baixos: '1d3', medios: '1d3+1', altos: '2d4' },
    { nivel: 3, nome: 'Vila pequena ou feudo', baixos: '1d4', medios: '2d4', altos: '2d6' },
    { nivel: 4, nome: 'Vila grande ou baronato', baixos: '1d6', medios: '2d4+1', altos: '2d6+2' },
    { nivel: 5, nome: 'Cidade pequena ou condado', baixos: '1d8', medios: '2d6', altos: '2d8+2' },
    { nivel: 6, nome: 'Cidade grande ou ducado', baixos: '1d10', medios: '2d6+1', altos: '2d10+2' },
    { nivel: 7, nome: 'Metrópole ou reino pequeno', baixos: '1d12', medios: '2d8+1', altos: '2d12+2' },
  ];

  // População por faixa de nível (LB p. 289)
  const POPULACAO = { 1: '1.000 a 2.500 pessoas', 2: '1.000 a 2.500 pessoas', 3: '5 a 25 mil pessoas', 4: '5 a 25 mil pessoas', 5: '5 a 25 mil pessoas', 6: '50 a 100 mil pessoas', 7: '50 a 100 mil pessoas' };

  /*
   * Ações de domínio (LB p. 299–300). cd: 'fixa' (valor), 'nivel' (base + nível) ou 'governar' (20 + 2 × próximo nível).
   */
  const ACOES = [
    { id: 'aumentar-corte', nome: 'Aumentar Corte', pericia: 'nobreza', cd: { tipo: 'fixa', base: 20 }, custo: '1 LO (0 LO para trocar um conselheiro ou diminuir a corte)', efeito: 'Corte sobe uma categoria. Também serve para trocar um conselheiro ou diminuir a corte em uma categoria.', pagina: '299' },
    { id: 'construir', nome: 'Construir', pericia: 'construcao', cd: { tipo: 'nivel', base: 20 }, custo: 'Definido pela construção (pago mesmo se falhar)', efeito: 'Ergue uma construção.', pagina: '299' },
    { id: 'convocar-camponeses', nome: 'Convocar Camponeses', pericia: null, custo: '1 LO', efeito: 'Gera 1d6 unidades de camponeses até o fim do turno. Popularidade –1 categoria.', pagina: '300' },
    { id: 'extorquir', nome: 'Extorquir', pericia: 'intimidacao', cd: { tipo: 'nivel', base: 20 }, custo: '—', efeito: '1d6 LO + nível do domínio. Popularidade –1 categoria.', pagina: '300' },
    { id: 'festival', nome: 'Festival', pericia: 'atuacao', cd: { tipo: 'nivel', base: 20 }, custo: '1 LO', efeito: 'Popularidade +1 categoria.', pagina: '300' },
    { id: 'financas', nome: 'Finanças', pericia: 'nobreza', cd: { tipo: 'fixa', base: 20 }, custo: '—', efeito: 'Converte dinheiro pessoal em lingotes, ou o contrário, a 1.000 PP por 1 LO.', pagina: '300' },
    { id: 'governar', nome: 'Governar', pericia: 'nobreza', cd: { tipo: 'governar' }, custo: '5 LO × o próximo nível', efeito: 'O domínio sobe um nível. Só uma vez por turno de domínio.', pagina: '300' },
    { id: 'recrutar-tropas', nome: 'Recrutar Tropas', pericia: null, custo: 'Definido pela unidade', efeito: 'Recruta até (nível do domínio) unidades por ação, das que você tem a construção.', pagina: '300' },
    { id: 'resolver-evento', nome: 'Resolver evento', pericia: 'evento', cd: { tipo: 'nivel', base: 25 }, custo: '—', efeito: 'Resolve um evento aleatório pela regra simplificada.', pagina: '303' },
    { id: 'caravana', nome: 'Criar caravana', pericia: null, custo: 'Até 1d4 LO por nível do domínio', efeito: 'Exige Caravançará. Na próxima etapa de impostos, Nobreza CD 20 + dados gastos.', pagina: '291', requer: 'caravancara' },
  ];

  /*
   * Tabela 8-13: Eventos (LB p. 303). pericias: teste para resolver (CD 25 + nível) gastando uma ação.
   * batalha: Poder e Guerra do inimigo.
   */
  const EVENTOS = [
    { de: 1, ate: 2, id: 'ataque-de-dragao', nome: 'Ataque de Dragão', resumo: 'O domínio perde um nível, uma construção aleatória e 1d6 unidades.', pericias: [] },
    { de: 3, ate: 7, id: 'invasores', nome: 'Invasores', resumo: 'Batalha. Inimigo com Poder 1d12 por nível do domínio; líder com Guerra 2d6+10.', pericias: [], batalha: { poder: '1d12×nivel', guerra: '2d6+10' } },
    { de: 8, ate: 11, id: 'monstro', nome: 'Monstro', resumo: 'Gaste uma ação e passe em Sobrevivência. Se falhar ou não agir: popularidade –1 e perde uma construção aleatória.', pericias: ['sobrevivencia'] },
    { de: 12, ate: 15, id: 'peste', nome: 'Peste', resumo: 'Popularidade –1 e perde 1d3+1 unidades.', pericias: [] },
    { de: 16, ate: 20, id: 'fenomeno-natural', nome: 'Fenômeno Natural', resumo: '1d6: 1) perde 1 nível; 2–3) perde uma construção aleatória; 4–6) ganhos –1d6 LO neste turno.', pericias: [], sub: [{ de: 1, ate: 1, texto: 'Desastre (tornado, terremoto): o domínio perde 1 nível.' }, { de: 2, ate: 3, texto: 'Problema maior (inundação, incêndio): perde uma construção aleatória.' }, { de: 4, ate: 6, texto: 'Problema menor (nevasca, desmoronamento, tempestade, seca): ganhos –1d6 LO neste turno.' }] },
    { de: 21, ate: 22, id: 'fenomeno-magico', nome: 'Fenômeno Mágico', resumo: '1d6: 1) sem ações de domínio neste turno; 2–3) –5 nas ações; 4–6) –2 nas ações.', pericias: [], sub: [{ de: 1, ate: 1, texto: 'Mortos vagam pela terra: nenhuma ação de domínio neste turno.', modAcoes: null, semAcoes: true }, { de: 2, ate: 3, texto: 'Comitiva feérica: –5 nas ações de domínio neste turno.', modAcoes: -5 }, { de: 4, ate: 6, texto: 'Um bruxo amaldiçoa a terra: –2 nas ações de domínio neste turno (e o leite azeda).', modAcoes: -2 }] },
    { de: 23, ate: 26, id: 'questao-diplomatica', nome: 'Questão Diplomática', resumo: 'Um emissário exige algo. Aceitar, ignorar ou gastar uma ação e passar em Diplomacia para recusar sem consequências. Ignorar (ou falhar) pode trazer ações hostis, talvez um ataque (invasores) no próximo turno.', pericias: ['diplomacia'] },
    { de: 27, ate: 30, id: 'levante', nome: 'Levante', resumo: 'Popularidade –2 categorias (pode causar revolta).', pericias: [] },
    { de: 31, ate: 35, id: 'intriga', nome: 'Intriga', resumo: 'Gaste uma ação e passe em Enganação. Se falhar ou não agir: corte –1 e popularidade –1.', pericias: ['enganacao'] },
    { de: 36, ate: 42, id: 'questao-de-justica', nome: 'Questão de Justiça', resumo: 'Gaste uma ação e passe em Intuição ou Investigação. Se falhar ou não agir: popularidade –2.', pericias: ['intuicao', 'investigacao'] },
    { de: 43, ate: 52, id: 'bandidos', nome: 'Bandidos', resumo: 'Popularidade –1 no fim de cada turno até derrotá-los: uma ação e batalha (Poder 2d4 + nível; líder Guerra 2d4+5).', pericias: [], batalha: { poder: '2d4+nivel', guerra: '2d4+5' } },
    { de: 53, ate: 56, id: 'corrupcao', nome: 'Corrupção', resumo: 'Ganhos –1d6 LO por turno até resolver: uma ação e Intuição ou Investigação (se passar, corte –1, mas a corrupção acaba).', pericias: ['intuicao', 'investigacao'] },
    { de: 57, ate: 61, id: 'questao-comercial', nome: 'Questão Comercial', resumo: 'Gaste uma ação e passe em Diplomacia. Se falhar ou não agir: ganhos –2d6 LO neste turno.', pericias: ['diplomacia'] },
    { de: 62, ate: 70, id: 'saqueadores', nome: 'Saqueadores', resumo: 'Batalha. Inimigo com Poder 1d8 por nível do domínio; líder com Guerra 2d4+10.', pericias: [], batalha: { poder: '1d8×nivel', guerra: '2d4+10' } },
    { de: 71, ate: 90, id: 'nenhum', nome: 'Nenhum evento', resumo: 'Um turno tranquilo.', pericias: [] },
    { de: 91, ate: 100, id: 'regalia', nome: 'Regalia', resumo: '1d6: 1–2) +1d6 LO; 3–4) +2 nas ações neste turno; 5–6) popularidade +1.', pericias: [], sub: [{ de: 1, ate: 2, texto: 'Clima bom, presente do suserano: +1d6 LO neste turno.' }, { de: 3, ate: 4, texto: 'Boa ideia de um conselheiro: +2 nos testes de ação de domínio neste turno.', modAcoes: 2 }, { de: 5, ate: 6, texto: 'Festival, arco-íris mágico: popularidade aumenta em uma categoria.' }] },
  ];

  // Batalhas (LB p. 303): resultado do teste oposto de Guerra, do ponto de vista do regente
  const BATALHA = [
    { min: 10, texto: 'Vitória total! Invasores repelidos; espólios de 1d6 LO.', unidades: null, lo: '+1d6' },
    { min: 5, texto: 'Vitória! Invasores repelidos.', unidades: null, lo: null },
    { min: 0, texto: 'Invasores repelidos, ao custo de vidas: perde 1d3 unidades.', unidades: '1d3', lo: null, vence: true },
    { min: -4, texto: 'Invasores saqueiam a terra: perde 1d3+1 unidades e 2d6 LO.', unidades: '1d3+1', lo: '-2d6' },
    { min: -9, texto: 'Invasores queimam propriedades: perde 1d4+1 unidades, 3d6 LO e uma construção aleatória.', unidades: '1d4+1', lo: '-3d6', construcao: true },
    { min: -Infinity, texto: 'Invasores massacram o povo: perde 2d4+1 unidades, 4d6 LO, uma construção aleatória e um nível.', unidades: '2d4+1', lo: '-4d6', construcao: true, nivel: true },
  ];
  const PODER_PATAMAR = [
    { id: 'iniciante', nome: 'Iniciante (1º–4º)', poder: 1 },
    { id: 'veterano', nome: 'Veterano (5º–10º)', poder: 2 },
    { id: 'campeao', nome: 'Campeão (11º–16º)', poder: 5 },
    { id: 'lenda', nome: 'Lenda (17º–20º)', poder: 10 },
  ];

  G.mecanica = { TERRENOS, CORTES, POPULARIDADE, PERICIAS, CONSELHEIROS, CONSTRUCOES, UNIDADES, IMPOSTOS, POPULACAO, ACOES, EVENTOS, BATALHA, PODER_PATAMAR };
})(typeof window !== 'undefined' ? window : globalThis);
