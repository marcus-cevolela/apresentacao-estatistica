//============================== DADOS DERIVADOS ===================================//
const BAIRROS_COM_DADOS = BAIRROS.map((bairro) => ({
    ...bairro,
    densidade: bairro.populacao2022 ? bairro.populacao2022 / bairro.area : null,
    variacao: bairro.populacao2010 && bairro.populacao2022 ? (bairro.populacao2022 / bairro.populacao2010 - 1) * 100 : null,
}));

const dadosPorCodigo = Object.fromEntries(BAIRROS_COM_DADOS.map((bairro) => [bairro.codigo, bairro]));

const POPULACAO_TOTAL = BAIRROS.reduce((soma, b) => soma + (b.populacao2022 || 0), 0);
const AREA_TOTAL = BAIRROS.reduce((soma, b) => soma + b.area, 0);
const NOMES_NIVEIS = { ap: "Área de Planejamento", rp: "Região de Planejamento", ra: "Região Administrativa" };
const MODOS_POR_BAIRRO = ["densidade", "variacao"];

const valoresUnicos = (lista) => [...new Set(lista)];

function agruparBairros(nivel, valor) {
    const bairros = BAIRROS_COM_DADOS.filter((b) => b[nivel] === valor);
    const populacao2022 = bairros.reduce((soma, b) => soma + (b.populacao2022 || 0), 0);
    const populacao2010 = bairros.reduce((soma, b) => soma + (b.populacao2010 || 0), 0);
    const area = bairros.reduce((soma, b) => soma + b.area, 0);

    return {
        valor,
        bairros,
        populacao2022,
        populacao2010,
        area,
        densidade: populacao2022 / area,
        variacao: (populacao2022 / populacao2010 - 1) * 100,
        participacao: (populacao2022 / POPULACAO_TOTAL) * 100,
    };
}

function listarGrupos(nivel) {
    return valoresUnicos(BAIRROS.map((b) => b[nivel])).sort().map((valor) => agruparBairros(nivel, valor));
}

function nomeDoGrupo(nivel, valor) {
    return nivel === "ap" ? `${valor} · ${AREAS_PLANEJAMENTO[valor].nome}` : valor;
}

//============================== CORES DO MAPA ===================================//
function gerarTons(nivel) {
    const tons = {};
    for (const ap of Object.keys(AREAS_PLANEJAMENTO)) {
        const grupos = valoresUnicos(BAIRROS.filter((b) => b.ap === ap).map((b) => b[nivel])).sort();
        grupos.forEach((grupo, indice) => {
            const t = grupos.length < 2 ? 0.5 : indice / (grupos.length - 1);
            const base = AREAS_PLANEJAMENTO[ap].cor;
            tons[grupo] = t < 0.5 ? misturarCores(base, "#143A36", (0.5 - t) * 0.6) : misturarCores(base, "#FFFFFF", (t - 0.5) * 0.8);
        });
    }
    return tons;
}

const CORES_RP = gerarTons("rp");
const CORES_RA = gerarTons("ra");
const RAMPA_DENSIDADE = ["#FFF0B8", "#F9A65A", "#D7301F", "#6B0011"];

function corDaDensidade(valor) {
    if (!valor) return "#BBBBBB";
    const escala = Math.min(1, Math.max(0, (Math.log10(Math.max(valor, 50)) - Math.log10(50)) / 3)) * 3;
    const faixa = Math.min(2, Math.floor(escala));
    return misturarCores(RAMPA_DENSIDADE[faixa], RAMPA_DENSIDADE[faixa + 1], escala - faixa);
}

function corDaVariacao(valor) {
    if (valor === null || valor === undefined) return "#BBBBBB";
    return valor < 0
        ? misturarCores("#F2E3DA", "#B77756", Math.min(1, -valor / 30))
        : misturarCores("#DDEBE4", "#17846C", Math.min(1, valor / 50));
}

function corDoBairro(bairro, modo) {
    const cores = {
        ap: () => AREAS_PLANEJAMENTO[bairro.ap].cor,
        rp: () => CORES_RP[bairro.rp],
        ra: () => CORES_RA[bairro.ra],
        densidade: () => corDaDensidade(bairro.densidade),
        variacao: () => corDaVariacao(bairro.variacao),
    };
    return cores[modo]();
}

function montarLegenda(modo) {
    if (modo === "ap") {
        return Object.entries(AREAS_PLANEJAMENTO)
            .map(([ap, { nome, cor }]) => `<span><i style="background:${cor}"></i>${ap} · ${escaparHtml(nome)}</span>`)
            .join("");
    }
    if (modo === "rp") {
        return Object.entries(CORES_RP).sort()
            .map(([rp, cor]) => `<span><i style="background:${cor}"></i>${escaparHtml(rp)}</span>`)
            .join("");
    }
    if (modo === "ra") return "<span>33 RAs, em tons da cor da sua AP. Clique numa RA para ver o detalhe.</span>";
    if (modo === "densidade") {
        return '<span>50</span><span class="gradiente"></span><span>50 mil hab./km² (escala logarítmica)</span><span><i style="background:#BBBBBB"></i>sem dado</span>';
    }
    return '<span><i style="background:#B77756"></i>perdeu população</span><span><i style="background:#17846C"></i>ganhou população</span><span><i style="background:#BBBBBB"></i>sem dado</span>';
}

//============================== PAINEL LATERAL ===================================//
const listaDeDefinicoes = (pares) => "<dl>" + pares.map(([termo, valor]) => `<dt>${termo}</dt><dd>${valor}</dd>`).join("") + "</dl>";

function tabelaPequena(cabecalho, linhas) {
    const th = cabecalho.map((c, i) => `<th${i ? ' class="direita"' : ""}>${c}</th>`).join("");
    const tr = linhas.map((linha) => "<tr>" + linha.map((c, i) => `<td${i ? ' class="direita"' : ""}>${c}</td>`).join("") + "</tr>").join("");
    return `<table class="tabela-pequena"><tr>${th}</tr>${tr}</table>`;
}

const BOTAO_VOLTAR = '<button class="chip botao-voltar" data-acao="voltar">Voltar ao resumo</button>';

function painelDoGrupo(nivel, valor, bairroBuscado) {
    const grupo = agruparBairros(nivel, valor);
    const primeiro = grupo.bairros[0];

    const extras = {
        ap: [["RPs", valoresUnicos(grupo.bairros.map((b) => b.rp)).length], ["RAs", valoresUnicos(grupo.bairros.map((b) => b.ra)).length]],
        rp: [["AP", primeiro.ap], ["RAs", valoresUnicos(grupo.bairros.map((b) => b.ra)).length]],
        ra: [["RP", escaparHtml(primeiro.rp)], ["AP", primeiro.ap]],
    }[nivel];

    const lista = {
        ap: ["RPs", valoresUnicos(grupo.bairros.map((b) => b.rp))],
        rp: ["RAs", valoresUnicos(grupo.bairros.map((b) => b.ra))],
        ra: ["Bairros", grupo.bairros.map((b) => b.nome).sort()],
    }[nivel];

    return `
        <p class="kicker">${NOMES_NIVEIS[nivel]}</p>
        <h3>${escaparHtml(nomeDoGrupo(nivel, valor))}</h3>
        ${bairroBuscado ? `<p class="dica-texto">Bairro buscado: <b>${escaparHtml(bairroBuscado)}</b></p>` : ""}
        ${listaDeDefinicoes([
            ["Bairros", grupo.bairros.length],
            ...extras,
            ["Área", formatarNumero(grupo.area, 1) + " km²"],
            ["População 2010", formatarNumero(grupo.populacao2010)],
            ["População 2022", formatarNumero(grupo.populacao2022)],
            ["Variação", formatarSinal(grupo.variacao) + "%"],
            ["Densidade", formatarNumero(grupo.densidade) + " hab./km²"],
            ["% da cidade", formatarNumero(grupo.participacao, 1) + "%"],
        ])}
        <p class="dica-texto"><b>${lista[0]}:</b> ${lista[1].map(escaparHtml).join(", ")}</p>
        ${BOTAO_VOLTAR}`;
}

function painelDoBairro(bairro) {
    return `
        <p class="kicker">Bairro nº ${bairro.numero}</p>
        <h3>${escaparHtml(bairro.nome)}</h3>
        ${listaDeDefinicoes([
            ["Região Administrativa", escaparHtml(bairro.ra)],
            ["Região de Planejamento", escaparHtml(bairro.rp)],
            ["Área de Planejamento", bairro.ap],
            ["Área", formatarNumero(bairro.area, 2) + " km²"],
            ["População 2010", formatarNumero(bairro.populacao2010)],
            ["População 2022", formatarNumero(bairro.populacao2022)],
            ["Variação", bairro.variacao === null ? "–" : formatarSinal(bairro.variacao) + "%"],
            ["Densidade", bairro.densidade ? formatarNumero(bairro.densidade) + " hab./km²" : "–"],
        ])}
        ${bairro.populacao2022 ? "" : '<p class="dica-texto">Bairro criado depois do Censo 2022, sem população recenseada.</p>'}
        ${BOTAO_VOLTAR}`;
}

function painelResumo(modo) {
    if (modo === "ap") {
        const linhas = listarGrupos("ap").map((g) => [
            `<i class="amostra" style="background:${AREAS_PLANEJAMENTO[g.valor].cor}"></i>${g.valor.replace("AP ", "")}`,
            formatarNumero(g.populacao2022),
            formatarNumero(g.participacao, 1),
            formatarNumero(g.densidade),
        ]);
        return `<p class="kicker">Resumo · 5 APs</p><h3>Município do Rio</h3>
            ${tabelaPequena(["AP", "Pop. 2022", "%", "hab./km²"], linhas)}
            <p class="dica-texto">A AP 3 tem a maior população e a maior densidade; a AP 5 tem 47,5% da área. Clique numa AP para ver o detalhe.</p>`;
    }

    if (modo === "rp") {
        const linhas = listarGrupos("rp").map((g) => [escaparHtml(g.valor), formatarNumero(g.populacao2022), formatarNumero(g.densidade)]);
        return `<p class="kicker">Resumo · 16 RPs</p><h3>Regiões de Planejamento</h3>
            ${tabelaPequena(["RP", "Pop. 2022", "hab./km²"], linhas)}
            <p class="dica-texto">Clique numa RP para ver o detalhe.</p>`;
    }

    if (modo === "ra") {
        const grupos = listarGrupos("ra");
        const extremo = (campo, sentido) => [...grupos].sort((a, b) => sentido * (b[campo] - a[campo]))[0];
        const destaque = (g, texto) => `${escaparHtml(g.valor)}<br>${texto}`;
        return `<p class="kicker">Resumo · 33 RAs</p><h3>Regiões Administrativas</h3>
            ${listaDeDefinicoes([
                ["Mais populosa", destaque(extremo("populacao2022", 1), formatarNumero(extremo("populacao2022", 1).populacao2022) + " hab.")],
                ["Menos populosa", destaque(extremo("populacao2022", -1), formatarNumero(extremo("populacao2022", -1).populacao2022) + " hab.")],
                ["Mais densa", destaque(extremo("densidade", 1), formatarNumero(extremo("densidade", 1).densidade) + " hab./km²")],
                ["Menos densa", destaque(extremo("densidade", -1), formatarNumero(extremo("densidade", -1).densidade) + " hab./km²")],
                ["Maior área", destaque(extremo("area", 1), formatarNumero(extremo("area", 1).area, 1) + " km²")],
                ["Bairros por RA", "média " + formatarNumero(BAIRROS.length / grupos.length, 1)],
            ])}
            <p class="dica-texto">5 RAs têm um único bairro: Rocinha, Jacarezinho, Complexo do Alemão, Maré e Cidade de Deus. Clique numa RA para ver o detalhe.</p>`;
    }

    if (modo === "densidade") {
        const ordenados = BAIRROS_COM_DADOS.filter((b) => b.densidade).sort((a, b) => b.densidade - a.densidade);
        const mediana = quantil(ordenados.map((b) => b.densidade).sort((a, b) => a - b), 0.5);
        const linha = (b) => [escaparHtml(b.nome), formatarNumero(b.densidade)];
        return `<p class="kicker">Resumo · densidade</p><h3>${formatarNumero(POPULACAO_TOTAL / AREA_TOTAL)} hab./km² na cidade</h3>
            ${listaDeDefinicoes([["Mediana dos bairros", formatarNumero(mediana) + " hab./km²"]])}
            <p class="dica-texto"><b>Mais densos</b></p>${tabelaPequena(["Bairro", "hab./km²"], ordenados.slice(0, 5).map(linha))}
            <p class="dica-texto"><b>Menos densos</b></p>${tabelaPequena(["Bairro", "hab./km²"], ordenados.slice(-5).reverse().map(linha))}`;
    }

    const ordenados = BAIRROS_COM_DADOS.filter((b) => b.variacao !== null).sort((a, b) => b.variacao - a.variacao);
    const cresceram = ordenados.filter((b) => b.variacao > 0).length;
    const populacao2010 = BAIRROS.reduce((soma, b) => soma + (b.populacao2010 || 0), 0);
    const linha = (b) => [escaparHtml(b.nome), formatarSinal(b.variacao)];
    return `<p class="kicker">Resumo · variação 2010–2022</p><h3>${cresceram} bairros cresceram, ${ordenados.length - cresceram} encolheram</h3>
        ${listaDeDefinicoes([["Cidade", formatarSinal((POPULACAO_TOTAL / populacao2010 - 1) * 100) + "%"]])}
        <p class="dica-texto"><b>Maiores altas</b></p>${tabelaPequena(["Bairro", "%"], ordenados.slice(0, 5).map(linha))}
        <p class="dica-texto"><b>Maiores quedas</b></p>${tabelaPequena(["Bairro", "%"], ordenados.slice(-5).reverse().map(linha))}`;
}

//============================== MAPA INTERATIVO ===================================//
function inicializarMapaInterativo() {
    const svg = document.getElementById("mapaBairros");
    const painel = document.getElementById("painelMapa");
    const legenda = document.getElementById("legendaMapa");
    const busca = document.getElementById("buscaBairro");
    const botoesModo = [...document.querySelectorAll("[data-modo]")];
    const caminhos = criarMapa(svg);

    let modo = "ap";
    let selecionado = null;

    const porBairro = () => MODOS_POR_BAIRRO.includes(modo);

    function pintarMapa() {
        caminhos.forEach((caminho) => pintarBairro(caminho, corDoBairro(dadosPorCodigo[caminho.dataset.codigo], modo)));
        svg.classList.toggle("bordas-finas", porBairro());
        if (porBairro()) desenharContornos(svg, "ap", { comRotulos: false, fino: true });
        else desenharContornos(svg, modo);
        legenda.innerHTML = montarLegenda(modo);
    }

    function destacar(filtro, caminhoSvg) {
        caminhos.forEach((caminho) => destacarBairro(caminho, filtro(dadosPorCodigo[caminho.dataset.codigo])));
        desenharSelecao(svg, caminhoSvg);
    }

    function limparSelecao() {
        selecionado = null;
        caminhos.forEach((caminho) => destacarBairro(caminho, true));
        desenharSelecao(svg, null);
        painel.innerHTML = painelResumo(modo);
    }

    function selecionarGrupo(valor, bairroBuscado) {
        selecionado = `${modo}:${valor}`;
        destacar((b) => b[modo] === valor, CONTORNOS[modo][valor].caminho);
        painel.innerHTML = painelDoGrupo(modo, valor, bairroBuscado);
    }

    function selecionarBairro(bairro) {
        selecionado = `bairro:${bairro.codigo}`;
        destacar((b) => b.codigo === bairro.codigo, CAMINHOS_BAIRROS[bairro.codigo]);
        painel.innerHTML = painelDoBairro(BAIRROS_COM_DADOS.find((b) => b.codigo === bairro.codigo));
    }

    botoesModo.forEach((botao) => {
        botao.addEventListener("click", () => {
            modo = botao.dataset.modo;
            marcarBotaoAtivo(botoesModo, botao);
            pintarMapa();
            limparSelecao();
        });
    });

    svg.addEventListener("click", (evento) => {
        const codigo = evento.target.dataset?.codigo;
        if (!codigo) return;
        const bairro = dadosPorCodigo[codigo];

        if (porBairro()) {
            selecionado === `bairro:${codigo}` ? limparSelecao() : selecionarBairro(bairro);
        } else {
            selecionado === `${modo}:${bairro[modo]}` ? limparSelecao() : selecionarGrupo(bairro[modo]);
        }
    });

    painel.addEventListener("click", (evento) => {
        if (evento.target.dataset.acao === "voltar") limparSelecao();
    });

    document.getElementById("listaBairros").innerHTML = BAIRROS.map((b) => `<option value="${escaparHtml(b.nome)}">`).join("");

    busca.addEventListener("change", () => {
        const termo = busca.value.trim().toLowerCase();
        const bairro = BAIRROS.find((b) => b.nome.toLowerCase() === termo) || BAIRROS.find((b) => b.nome.toLowerCase().includes(termo));
        if (!bairro) return;

        busca.value = "";
        busca.blur();
        porBairro() ? selecionarBairro(bairro) : selecionarGrupo(bairro[modo], bairro.nome);
    });

    ativarDicaDoMapa(svg, document.getElementById("dicaMapa"), (b) => (porBairro() ? b.nome : `${nomeDoGrupo(modo, b[modo])} · ${b.nome}`));

    pintarMapa();
    limparSelecao();
}

//============================== COMPARAÇÃO DAS APS ===================================//
const TEXTOS_COMPARACAO = {
    populacao2022: "A AP 3 (Zona Norte) concentra um terço da população da cidade.",
    area: "A AP 5 (Zona Oeste) ocupa quase metade do território: 47,5% da área.",
    densidade: "A AP 3 tem cerca de 3 vezes a densidade das APs 4 e 5.",
    variacao: "Só as APs 4 e 5 ganharam moradores. A cidade como um todo perdeu 1,7%.",
};

const FORMATOS_COMPARACAO = {
    populacao2022: (v) => formatarNumero(v),
    area: (v) => formatarNumero(v, 1) + " km²",
    densidade: (v) => formatarNumero(v) + " hab./km²",
    variacao: (v) => formatarSinal(v) + "%",
};

function inicializarComparacaoAps() {
    const container = document.getElementById("barrasAps");
    const texto = document.getElementById("textoComparacao");
    const botoes = [...document.querySelectorAll("[data-medida]")];
    const grupos = listarGrupos("ap");

    function desenhar(medida) {
        const maximo = Math.max(...grupos.map((g) => Math.abs(g[medida])));
        const divergente = medida === "variacao";

        container.innerHTML = grupos.map((g) => {
            const largura = (Math.abs(g[medida]) / maximo) * (divergente ? 50 : 100);
            const posicao = !divergente ? `left:0;width:${largura}%`
                : g[medida] >= 0 ? `left:50%;width:${largura}%` : `left:${50 - largura}%;width:${largura}%`;

            return `
                <div class="linha-barra">
                    <div class="nome-barra">${g.valor}<small>${escaparHtml(AREAS_PLANEJAMENTO[g.valor].nome)}</small></div>
                    <div class="trilho">${divergente ? '<span class="eixo-zero"></span>' : ""}<span class="preenchimento" style="${posicao};background:${AREAS_PLANEJAMENTO[g.valor].cor}"></span></div>
                    <div class="valor-barra">${FORMATOS_COMPARACAO[medida](g[medida])}</div>
                </div>`;
        }).join("");

        texto.textContent = TEXTOS_COMPARACAO[medida];
    }

    botoes.forEach((botao) => {
        botao.addEventListener("click", () => {
            marcarBotaoAtivo(botoes, botao);
            desenhar(botao.dataset.medida);
        });
    });

    desenhar("populacao2022");
}

//============================== MÉDIA × MEDIANA ===================================//
const LARGURA_FAIXA = 20000;
const QUANTIDADE_FAIXAS = 18;

function inicializarEstatisticaBairros() {
    const comPopulacao = BAIRROS_COM_DADOS.filter((b) => b.populacao2022);
    const estatisticas = calcularEstatisticas(comPopulacao.map((b) => b.populacao2022));
    const svg = document.getElementById("histograma");
    const lista = document.getElementById("listaFaixa");

    document.getElementById("valorMedia").textContent = formatarNumero(estatisticas.media);
    document.getElementById("valorMediana").textContent = formatarNumero(estatisticas.mediana);

    const variaveis = [
        ["População (hab.)", comPopulacao.map((b) => b.populacao2022), 0],
        ["Área (km²)", comPopulacao.map((b) => b.area), 1],
        ["Densidade (hab./km²)", comPopulacao.map((b) => b.densidade), 0],
    ];

    document.getElementById("tabelaEstatisticas").innerHTML =
        "<tr><th>Variável</th><th>Média</th><th>Mediana</th><th>Desvio padrão</th><th>1º quartil</th><th>3º quartil</th><th>Coef. variação</th></tr>" +
        variaveis.map(([nome, valores, casas]) => {
            const e = calcularEstatisticas(valores);
            return `<tr><td>${nome}</td><td>${formatarNumero(e.media, casas)}</td><td>${formatarNumero(e.mediana, casas)}</td><td>${formatarNumero(e.desvioPadrao, casas)}</td><td>${formatarNumero(e.q1, casas)}</td><td>${formatarNumero(e.q3, casas)}</td><td>${formatarNumero(e.coeficienteVariacao)}%</td></tr>`;
        }).join("");

    const faixas = Array.from({ length: QUANTIDADE_FAIXAS }, (_, i) =>
        comPopulacao.filter((b) => b.populacao2022 >= i * LARGURA_FAIXA && b.populacao2022 < (i + 1) * LARGURA_FAIXA)
    );

    function desenhar() {
        const largura = svg.clientWidth;
        const altura = svg.clientHeight;
        const margem = { esquerda: 44, direita: 16, topo: 34, base: 40 };
        const larguraUtil = largura - margem.esquerda - margem.direita;
        const alturaUtil = altura - margem.topo - margem.base;
        const maior = Math.max(...faixas.map((f) => f.length));
        const cor = corDoTexto();

        const x = (v) => margem.esquerda + (v / (LARGURA_FAIXA * QUANTIDADE_FAIXAS)) * larguraUtil;
        const y = (v) => margem.topo + alturaUtil - (v / maior) * alturaUtil;
        let conteudo = "";

        for (let t = 0; t <= maior; t += 10) {
            conteudo += `<line x1="${margem.esquerda}" x2="${largura - margem.direita}" y1="${y(t)}" y2="${y(t)}" stroke="${cor}" stroke-opacity=".12"/>`;
            conteudo += `<text x="${margem.esquerda - 8}" y="${y(t) + 4}" text-anchor="end" class="texto-eixo" fill="${cor}">${t}</text>`;
        }

        faixas.forEach((faixa, i) => {
            const alturaBarra = alturaUtil - (y(faixa.length) - margem.topo);
            conteudo += `<rect data-faixa="${i}" x="${x(i * LARGURA_FAIXA) + 1}" y="${y(faixa.length)}" width="${Math.max(1, x(LARGURA_FAIXA) - margem.esquerda - 2)}" height="${alturaBarra}" fill="${corDaVariavel("--azul")}" rx="2" class="clicavel"/>`;
        });

        const passo = largura < 520 ? 100000 : 50000;
        for (let v = 0; v <= LARGURA_FAIXA * QUANTIDADE_FAIXAS; v += passo) {
            conteudo += `<text x="${x(v)}" y="${altura - margem.base + 20}" text-anchor="middle" class="texto-eixo" fill="${cor}">${v / 1000} mil</text>`;
        }

        conteudo += `<text x="${largura - margem.direita}" y="${altura - 6}" text-anchor="end" class="texto-eixo" fill="${cor}">habitantes por bairro</text>`;
        conteudo += `<text x="${margem.esquerda}" y="16" class="texto-eixo" fill="${cor}">nº de bairros</text>`;

        const linhas = [
            [estatisticas.mediana, "mediana", corDaVariavel("--verde"), -1],
            [estatisticas.media, "média", corDaVariavel("--terracota"), 1],
        ];
        for (const [valor, rotulo, corLinha, lado] of linhas) {
            conteudo += `<line x1="${x(valor)}" x2="${x(valor)}" y1="${margem.topo - 6}" y2="${margem.topo + alturaUtil}" stroke="${corLinha}" stroke-width="2.5" stroke-dasharray="6 4"/>`;
            conteudo += `<text x="${x(valor) + lado * 6}" y="${margem.topo}" text-anchor="${lado < 0 ? "end" : "start"}" class="rotulo-linha" fill="${corLinha}">${rotulo}</text>`;
        }

        svg.innerHTML = conteudo;
    }

    svg.addEventListener("click", (evento) => {
        const indice = evento.target.dataset?.faixa;
        if (indice === undefined) return;
        const faixa = faixas[indice];
        const inicio = formatarNumero(indice * LARGURA_FAIXA);
        const fim = formatarNumero((Number(indice) + 1) * LARGURA_FAIXA - 1);
        lista.textContent = `${inicio} a ${fim} hab.: ${faixa.length} bairro(s). ${faixa.map((b) => b.nome).join(", ")}`;
    });

    redesenharAoRedimensionar(svg, desenhar);
    return desenhar;
}

function inicializarItem1() {
    inicializarMapaInterativo();
    inicializarComparacaoAps();
    return inicializarEstatisticaBairros();
}
