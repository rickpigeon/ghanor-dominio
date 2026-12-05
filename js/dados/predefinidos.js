/*
 * Domínios predefinidos. "oficial: true" = estatísticas dadas pelo livro citado.
 * "oficial: false" = o livro descreve o lugar mas não dá estatísticas de domínio; os números
 * são sugestão deste app ([Adição]) a partir da descrição, e o mestre pode mudar à vontade.
 */
(function (raiz) {
  const G = raiz.GHANOR = raiz.GHANOR || {};
  const c = (id) => ({ id });
  const t = (id, qtd) => ({ id, qtd });

  G.predefinidos = [
    {
      id: 'zero',
      nome: 'Domínio do zero',
      fonte: 'LB p. 288',
      oficial: true,
      resumo: 'Terras virgens conquistadas numa aventura. Custa uma ação de domínio, 5.000 PP e um teste de Nobreza (CD 20). Começa no nível 1, com corte inexistente, popularidade Tolerado e sem tesouro nem construções.',
      textos: [],
      estado: {
        identidade: { nome: '', regente: '' },
        nivel: 1, corte: 'inexistente', popularidade: 'tolerado', tesouro: 0, construcoes: [], tropas: [],
      },
    },
    {
      id: 'santa-sicaria',
      nome: 'Ilha de Santa Sicária (Santa Crysnia)',
      fonte: 'LdB p. 28',
      oficial: true,
      resumo: 'A ilha fluvial da aventura "Por um Punhado de Prata". Se o grupo aceitar o convite dos sábios, entra para o conselho da ilha como regente de um domínio de nível 1. O nome antigo era Ilha de Santa Crysnia.',
      textos: ['santaSicaria', 'formulaDaPaz', 'pracaDaBeata'],
      escolha: {
        rotulo: 'Nome do domínio',
        opcoes: [
          { valor: 'Ilha de Santa Sicária', rotulo: 'Ilha de Santa Sicária (nome atual)' },
          { valor: 'Ilha de Santa Crysnia', rotulo: 'Ilha de Santa Crysnia (o nome de volta)' },
        ],
        aplicar: (e, v) => { e.identidade.nome = v; },
      },
      estado: {
        identidade: {
          nome: 'Ilha de Santa Sicária',
          regente: 'O conselho da ilha (os personagens)',
          localizacao: 'Ilha no meio de um rio, com porto, a Meiuca e a Praça da Beata',
          comunidades: 'Porto de Santa Sicária; as quatro famílias da Meiuca: Brejeiro, Da Ceifa, Vacaria e Das Redes',
          brasao: 'Fonte da Santa que Chora (imagem de Santa Crysnia)',
          descricao: 'Os personagens libertaram os ilhéus do jugo dos piratas do Capitão Vananghar. A Fonte da Santa que Chora, na Praça da Beata, emana a Fórmula Mágica da Paz: no porto ninguém consegue cometer violência física sem passar em Vontade CD 30. O conselho anterior se reunia numa mesa do Bardo Lacustre, a única taverna em léguas. Os sábios gastaram todo o tesouro da ilha (5.000 PP) para pagar os personagens.',
        },
        nivel: 1,
        terreno: { principal: 'pantano', agua: true, elementoMistico: false, elementoDescricao: '' },
        corte: 'inexistente', popularidade: 'popular', tesouro: 0,
        construcoes: [
          c('porto'),
          { id: null, nome: 'Fonte da Santa que Chora', pericia: 'religiao', custo: '', beneficio: '+5 de Fortificação. Relíquia santificada que emana a Fórmula Mágica da Paz no porto (LdB p. 27).', fortificacao: 5, renda: '', contaNoLimite: true },
        ],
        tropas: [],
        notas: 'Estatísticas oficiais (LdB p. 28): nível 1; pântano dentro de um rio, nível máximo 4; corte inexistente; popularidade inicial Popular; Fortificação 5; tesouro 0 LO; construções Porto (1d6 LO por turno) e Fonte da Santa que Chora (+5 de Fortificação).',
      },
    },
    {
      id: 'ruinas',
      nome: 'Domínio de Ruínas (arquimago)',
      fonte: 'DB p. 12',
      oficial: true,
      resumo: 'Poder da distinção arquimago: as ruínas onde a jornada começou viram sua torre. Não custa os 5.000 PP nem o teste de Nobreza, só uma ação de domínio. Nível 1, corte inexistente, popularidade Tolerado, sem tesouro e com uma construção à escolha.',
      textos: ['ruinas'],
      escolha: {
        rotulo: 'Construção inicial',
        opcoes: [
          { valor: 'salao-dos-misterios', rotulo: 'Salão dos Mistérios' },
          { valor: 'biblioteca', rotulo: 'Biblioteca' },
          { valor: 'circulo-de-poder', rotulo: 'Círculo de Poder' },
          { valor: 'linhas-misticas', rotulo: 'Linhas Místicas' },
          { valor: 'sala-de-meditacao', rotulo: 'Sala de Meditação' },
        ],
        aplicar: (e, v) => { e.construcoes = [{ id: v }]; },
      },
      estado: {
        identidade: { nome: 'Torre das Ruínas', regente: '', descricao: 'O antigo local onde o arquimago começou sua jornada ainda contém poder, e agora é a sua nova torre. Pré-requisito do poder: Teorias Místicas.' },
        nivel: 1, corte: 'inexistente', popularidade: 'tolerado', tesouro: 0,
        construcoes: [c('salao-dos-misterios')], tropas: [],
        notas: 'Pela DB p. 12, as demais regras de domínio valem normalmente. Como o arquimago é conjurador, ele pode escolher que o domínio seja místico (LB p. 300); nesse caso a Biblioteca, que é de Nobreza, não é permitida.',
      },
    },
    {
      id: 'gedevan',
      nome: 'Baronato de Gedevan',
      fonte: 'LdB p. 66',
      oficial: false,
      resumo: 'O feudo da baronesa Tessa Dilkar, no Vale da Neblina ("Em Pele de Lobo"). No epílogo, se o grupo não tiver um domínio, ela pode deixar o feudo para os heróis. O livro não dá estatísticas: os números são sugestão.',
      textos: ['gedevanBaronato', 'gedevanHereot', 'gedevanEpilogo'],
      estado: {
        identidade: {
          nome: 'Baronato de Gedevan',
          regente: 'Baronesa Tessa Dilkar (ou o grupo, se ela ceder o feudo)',
          localizacao: 'Vale da Neblina, fronteira leste de Sammelen com Vammira',
          comunidades: 'Castelo e aldeia de Hereot; fazendas e pastagens das terras altas; Colina da Cotovia',
          brasao: 'Lírio de Gedevan',
          descricao: 'Colinas e vales com bosques de pinheiros e riachos, sob neblina incessante. Exporta vinho, lã e peles. Hereot tem a taverna Lobo Cinzento, uma igreja de Santo Otto, um moinho no rio e uma pequena torre de vigia. O capitão Torquil lidera de 3d6+10 guardas e serve de magistrado; Etrius é o castelão. População: 370 na aldeia e cerca de 1.000 ao redor, diminuindo.',
        },
        nivel: 2,
        terreno: { principal: 'colinas', agua: false },
        corte: 'comum', conselheiros: [{ id: 'castelao', nome: 'Etrius' }], popularidade: 'tolerado', tesouro: 2,
        construcoes: [c('forte'), c('torre-de-vigia'), c('torre-de-guarnicao'), c('taverna'), c('capela'), c('fazenda')],
        tropas: [t('guardas', 2)],
        notas: '[Adição] Sugestão do app: população de cerca de 1.400 pessoas = nível 1 ou 2 (LB p. 289), apesar do título de baronato. Seis construções (o máximo do nível 2). O moinho de Hereot fica de fora até o domínio subir de nível. Torquil poderia ser o conselheiro capitão da guarda numa corte rica.',
      },
    },
    {
      id: 'corevan',
      nome: 'Corevan',
      fonte: 'DB p. 35',
      oficial: false,
      resumo: 'Terras alagadas na fronteira de Ghanor com Kottar, sob céu sempre nublado, onde o véu entre vivos e mortos é fino. Regente: Baronesa Alexandra. A DB não dá estatísticas: os números são sugestão.',
      textos: ['terrasDeAventura', 'corevan'],
      estado: {
        identidade: {
          nome: 'Corevan', regente: 'Baronesa Alexandra', lema: 'Temei a chuva', brasao: 'Corvo preto sobre campo gris com coroas azuis', gentilico: 'corevani',
          localizacao: 'Ghanor (fronteira com Kottar)',
          comunidades: 'Corremor (vila sobre palafitas), Guarida Cinzenta, Espinheiros, Atascadeiro, Ponte do Marnel',
          descricao: 'Domínio da ancestral Casa Corevan, recuperado por Brenna Corevan do General Abissal Vormirax. O Castelo do Corvo fica num fosso inundado, acessível só de barco (ou nadando entre piranhas). Economia: pesca, artesanato com um junco raro e ervas medicinais vendidas às guildas de alquimistas de Kottar, coordenadas por sábias anciãs.',
        },
        nivel: 3,
        terreno: { principal: 'pantano', agua: true, elementoMistico: true, elementoDescricao: 'Véu fino entre vivos e mortos; ossos de velhos conflitos' },
        corte: 'comum', conselheiros: [{ id: 'mago-da-corte', nome: 'Uma das sábias anciãs' }], popularidade: 'tolerado', tesouro: 4,
        construcoes: [c('forte'), c('castelo'), c('porto'), c('botica'), c('oficina'), c('torre-de-vigia'), c('torre-de-guarnicao')],
        tropas: [t('guardas', 2)],
        notas: '[Adição] Sugestão do app a partir da DB p. 35: pântano com rio (nível máximo 4), quatro comunidades e um pequeno castelo = nível 3. O véu entre vivos e mortos conta como elemento místico (+1 no Potencial Mágico).',
      },
    },
    {
      id: 'kregald',
      nome: 'Kregald',
      fonte: 'DB p. 36',
      oficial: false,
      resumo: 'Comunidades ao longo de um desfiladeiro nas Montanhas Azuis de Artus, que extraem o mármore celeste e guardam a rota comercial com Sammelen. Regente: Chefe Angvar. A DB não dá estatísticas: os números são sugestão.',
      textos: ['terrasDeAventura', 'kregald'],
      estado: {
        identidade: {
          nome: 'Kregald', regente: 'Chefe Angvar', lema: 'Flancos de mármore, veia de gelo', brasao: 'Cabeça de bode montês chifrudo sobre montanha preta', gentilico: 'kregaldês',
          localizacao: 'Artus (Montanhas Azuis), ao longo do rio Atavir Sul',
          comunidades: 'Granevor, Tar Myrkva, Dremmen, Bryskeld, Hallegat; Vanarn, no pontal dos rios',
          descricao: 'Vanengore, "A Linha Abaixo do Céu", é a passagem sagrada que espelha as Linhas do Céu. Economia: mármore celeste, vendido quase só a Sammelen, e as cabras montesas artusianas. Em Dremmen há um porto comprido e um salão dos guerreiros num pico espiralado. Nas profundezas está preso o demônio Lokkmar.',
        },
        nivel: 4,
        terreno: { principal: 'montanha', agua: true, elementoMistico: true, elementoDescricao: 'Vanengore, a passagem sagrada; a prisão de Lokkmar' },
        corte: 'comum', conselheiros: [{ id: 'capitao-da-guarda', nome: '' }], popularidade: 'popular', tesouro: 8,
        construcoes: [c('mina'), c('porto'), c('estrada'), c('forte'), c('patio-de-treinamento'), c('salao-de-guerreiros'), c('licas'), c('capela'), c('fazenda'), c('campo-de-treinamento'), c('torre-de-vigia')],
        tropas: [t('milicia', 3)],
        notas: '[Adição] Sugestão do app a partir da DB p. 36: montanha com rio (nível máximo 4) e cinco comunidades = nível 4. A Mina representa a extração do mármore celeste (–20% nos eventos aleatórios). A passagem sagrada conta como elemento místico.',
      },
    },
    {
      id: 'fontine',
      nome: 'Fontine',
      fonte: 'DB p. 38',
      oficial: false,
      resumo: 'Província de colinas em Zibrene, com vinhedos, feiras e tecidos lendários, dividida entre as casas rivais Prieno e Falsteri. A DB não dá estatísticas: os números são sugestão.',
      textos: ['terrasDeAventura', 'fontine'],
      estado: {
        identidade: {
          nome: 'Fontine', regente: 'Sirisco Prieno ou Maddelena Falsteri (depende de para quem você perguntar!)', lema: 'Próspera e Valente', brasao: 'Cisne sobre campo laranja e púrpura', gentilico: 'fontinense',
          localizacao: 'Zibrene, entre Ona Grisa e Raveno',
          comunidades: 'Fontine (cidade murada), Colifiero, Torre de Âmbar, Verano',
          descricao: 'Campos de trigo, vinhedos e celeiros fartos. Os Prieno produzem a seda dos besouros de fogo; os Falsteri, o cendálio do linho carnívoro. Também vinhos e madeira para barris e navios. Muralhas de calcário, feiras e festividades constantes, e a guerra entre a seda e o linho.',
        },
        nivel: 5,
        terreno: { principal: 'colinas', agua: false },
        corte: 'comum', conselheiros: [{ id: 'espiao', nome: '' }], popularidade: 'impopular', tesouro: 12,
        construcoes: [c('feira'), c('mercado'), c('palicada'), c('muralha'), c('fazenda'), c('celeiro'), c('adega'), c('oficina'), c('sede-de-guilda'), c('taverna'), c('palco'), c('povoado-afastado'), c('madeireira'), c('torre-de-guarnicao')],
        tropas: [t('guardas', 3)],
        notas: '[Adição] Sugestão do app a partir da DB p. 38: colinas (nível máximo 5), uma cidade murada e três comunidades = nível 5. A Madeireira fica nas florestas dos Prieno, liberada pelo Povoado Afastado. Popularidade Impopular por causa da rixa entre as casas.',
      },
    },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
