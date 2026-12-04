const AREAS_PLANEJAMENTO = {
    "AP 1": { nome: "Centro", cor: "#4C78A8" },
    "AP 2": { nome: "Zona Sul e Grande Tijuca", cor: "#F58518" },
    "AP 3": { nome: "Zona Norte", cor: "#54A24B" },
    "AP 4": { nome: "Barra e Jacarepaguá", cor: "#B279A2" },
    "AP 5": { nome: "Zona Oeste", cor: "#E45756" },
};

//============================== ITEM 2 ===================================//
const DIMENSOES_RESILIENCIA = [
    {
        nome: "Cooperação e Paz",
        titulo: "Homicídios: 13,31 por 100 mil habitantes em 2022",
        conceito: "Avalia segurança e convivência, condições para a vida coletiva e a resposta a crises.",
        indicadores: [
            ["13,31", "homicídios por 100 mil hab., 2022"],
            ["9,3", "mortes no trânsito por 100 mil hab., 2022"],
        ],
        barras: null,
        ressalva: "As taxas dimensionam riscos, mas não medem confiança, solidariedade ou coesão comunitária. São riscos diferentes e não se somam.",
    },
    {
        nome: "Igualdade e Equidade",
        titulo: "Desigualdade e acesso aparecem em métricas distintas",
        conceito: "Observa renda, distribuição de oportunidades e acesso territorial a serviços.",
        indicadores: [
            ["0,6391", "coeficiente de Gini, IBGE 2022 (0 a 1; maior = mais desigual)"],
            ["R$ 5.023", "renda familiar média, PNADc 2023"],
            ["25,2%", "da população a até 500 m de transporte de média/alta capacidade, 2023"],
            ["31,4%", "abaixo da linha internacional de pobreza (dado de 2010)"],
        ],
        barras: null,
        ressalva: "A renda média não mostra a distribuição; o Gini mede a desigualdade. A proximidade ao transporte não informa frequência, custo ou lotação.",
    },
    {
        nome: "Longevidade e Bem-estar",
        titulo: "Água potável chega a 98,35% da população",
        conceito: "Acompanha saúde preventiva, serviços básicos e condições para uma vida saudável.",
        indicadores: [
            ["308", "surtos de doenças infecciosas, 2023"],
            ["14,97", "mortes de menores de 5 anos por 1.000 nascidos vivos, 2023"],
        ],
        barras: {
            maximo: 100,
            unidade: "%",
            linhas: [
                ["População com água potável (Censo 2022)", 98.35],
                ["Coleta/afastamento de esgoto (Censo 2022)", 93.99],
                ["Vacina pentavalente, menores de 2 anos (SMS 2023)", 84.13],
            ],
        },
        ressalva: "As barras têm bases populacionais distintas: servem para ver os valores, não para comparar populações iguais.",
    },
    {
        nome: "Mudanças Climáticas e Resiliência",
        titulo: "Calor extremo: 43 dias em 2023",
        conceito: "Combina exposição a eventos extremos, recursos ambientais, emissões e infraestrutura.",
        indicadores: [
            ["106,88 m²", "de área verde por habitante, 2023"],
            ["20,11 Mt", "de emissões de GEE, 2023"],
            ["19,85%", "da área em UCs de proteção integral, 2025"],
            ["98,4%", "dos domicílios com energia da rede em tempo integral, 2022"],
            ["0,64%", "da população em áreas de alto risco geológico, 2022"],
        ],
        barras: {
            maximo: 50,
            unidade: " dias",
            linhas: [
                ["Calor extremo, 2023", 43],
                ["Tempestades extremas, 2023", 34],
            ],
        },
        ressalva: "A contagem de dias não mede intensidade nem danos. As emissões de 2023 são o recorte do painel e não se comparam à série do item 4.",
    },
    {
        nome: "Governança",
        titulo: "Planos de desastres são atualizados uma vez ao ano",
        conceito: "Observa planejamento, integração institucional e capacidade financeira do município.",
        indicadores: [
            ["1×/ano", "atualização dos planos de gerenciamento de desastres, COR 2024"],
            ["53,97%", "taxa de endividamento, CGM 2023"],
            ["33,36%", "despesas de capital sobre despesas totais, CGM 2023"],
            ["31,85%", "receita própria sobre receita total, CGM 2023"],
        ],
        barras: null,
        ressalva: "A revisão anual mostra rotina de planejamento. As proporções fiscais têm denominadores diferentes e não medem sozinhas a prontidão da cidade.",
    },
    {
        nome: "Desenvolvimento Econômico e Inovação",
        titulo: "Desemprego jovem foi cerca de 3 vezes o total",
        conceito: "Aborda emprego, renda, qualificação e capacidade produtiva.",
        indicadores: [
            ["R$ 53.078", "PIB per capita, IBGE 2021"],
            ["91,8%", "conclusão do ensino fundamental I, 2020–2021"],
            ["92,5%", "conclusão do ensino médio, 2020–2021"],
            ["16,45%", "de domicílios desocupados, 2022"],
        ],
        barras: {
            maximo: 30,
            unidade: "%",
            linhas: [
                ["Pessoas de 18 a 24 anos", 25.4],
                ["Total da cidade", 8.5],
                ["Pessoas de 25 a 39 anos", 7.3],
            ],
        },
        ressalva: "Desemprego no 2º trimestre de 2024 (PNAD Contínua): 25,4 ÷ 8,5 ≈ 2,99. O contraste aponta uma barreira específica para os jovens.",
    },
];

//============================== ITEM 3 ===================================//
const DIMENSOES_IPS = [
    {
        nome: "Necessidades Humanas Básicas",
        componentes: [
            ["Nutrição e cuidados médicos básicos", "sífilis congênita; baixo peso ao nascer; pré-natal"],
            ["Água e saneamento", "água canalizada; esgotamento; acesso a banheiro"],
            ["Moradia", "favelas não urbanizadas; domicílios inadequados; energia"],
            ["Segurança pessoal", "homicídios; roubos de rua"],
        ],
    },
    {
        nome: "Fundamentos do Bem-Estar",
        componentes: [
            ["Acesso ao conhecimento básico", "proficiência em português; desempenho no fundamental"],
            ["Acesso à informação e comunicação", "telefone; internet"],
            ["Saúde e bem-estar", "doenças crônicas; dengue; idade ao morrer; tuberculose e HIV/Aids"],
            ["Qualidade do meio ambiente", "coleta seletiva; degradação de áreas verdes"],
        ],
    },
    {
        nome: "Oportunidades",
        componentes: [
            ["Direitos individuais", "mobilidade; homicídios por ação policial; deslocamento; participação política"],
            ["Liberdade individual e de escolha", "gravidez na adolescência; trabalho infantil; acesso à cultura"],
            ["Tolerância e inclusão", "violência contra a mulher; homicídios de jovens negros; vulnerabilidade familiar"],
            ["Acesso ao ensino superior", "pessoas com superior; negros e indígenas com superior; frequência"],
        ],
    },
];

const SERIE_IPS = [
    { ano: 2016, valor: 60.77, variacao: "—" },
    { ano: 2018, valor: 60.85, variacao: "+0,08" },
    { ano: 2020, valor: 60.79, variacao: "−0,06" },
    { ano: 2022, valor: 65.18, variacao: "+4,39" },
];

const MAIORES_IPS = [
    { posicao: 1, bairro: "Barra da Tijuca", nota: 79.29 },
    { posicao: 2, bairro: "Laranjeiras", nota: 77.47 },
    { posicao: 3, bairro: "Lagoa", nota: 77.40 },
    { posicao: 4, bairro: "Leblon", nota: 77.26 },
    { posicao: 5, bairro: "Flamengo", nota: 77.23 },
];

const MENORES_IPS = [
    { posicao: 154, bairro: "Bonsucesso", nota: 52.23 },
    { posicao: 155, bairro: "Grumari", nota: 51.23 },
    { posicao: 156, bairro: "Cidade Universitária", nota: 50.89 },
    { posicao: 157, bairro: "Jacaré", nota: 50.45 },
    { posicao: 158, bairro: "Cidade Nova", nota: 50.43 },
];

//============================== ITEM 4 ===================================//
const SERIE_EMISSOES = [
    { ano: 2012, valor: 23.867908 },
    { ano: 2013, valor: 24.073918 },
    { ano: 2014, valor: 25.115405 },
    { ano: 2015, valor: 24.202412 },
    { ano: 2016, valor: 23.002346 },
    { ano: 2017, valor: 22.489539 },
    { ano: 2018, valor: 21.41133 },
    { ano: 2019, valor: 21.250628 },
    { ano: 2020, valor: 17.6578 },
    { ano: 2021, valor: 20.913592 },
];

const SETORES_EMISSOES = [
    ["Energia estacionária", 52.4],
    ["Transportes", 22.7],
    ["Resíduos", 13.1],
    ["Processos industriais (IPPU)", 11.6],
    ["Agropecuária, floresta e uso do solo", 0.2],
];
