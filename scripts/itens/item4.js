//============================== SÉRIE DE EMISSÕES ===================================//
function inicializarSerieEmissoes() {
    const svg = document.getElementById("graficoEmissoes");
    const dica = document.getElementById("dicaEmissoes");
    const opcoes = { media: true, tendencia: true, excluir2020: false };

    function pontosConsiderados() {
        return opcoes.excluir2020 ? SERIE_EMISSOES.filter((p) => p.ano !== 2020) : SERIE_EMISSOES;
    }

    function atualizarPainel(estatisticas, regressao) {
        document.getElementById("tituloEstatisticas").textContent = opcoes.excluir2020
            ? "Estatísticas, sem 2020 (9 anos)"
            : "Estatísticas, 2012–2021 (10 anos)";

        const linhas = [
            ["Média", formatarNumero(estatisticas.media, 2)],
            ["Mediana", formatarNumero(estatisticas.mediana, 2)],
            ["Desvio padrão", formatarNumero(estatisticas.desvioPadrao, 2)],
            ["Coef. de variação", formatarNumero(estatisticas.coeficienteVariacao, 1) + "%"],
            ["1º e 3º quartis", formatarNumero(estatisticas.q1, 2) + " e " + formatarNumero(estatisticas.q3, 2)],
            ["Amplitude", formatarNumero(estatisticas.maximo - estatisticas.minimo, 2)],
        ];
        document.getElementById("tabelaEmissoes").innerHTML = linhas.map(([nome, valor]) => `<tr><td>${nome}</td><td>${valor}</td></tr>`).join("");

        document.getElementById("inclinacao").textContent = formatarSinal(regressao.inclinacao, 2) + " Mt por ano";
        document.getElementById("ajuste").textContent =
            `inclinação da reta de regressão; R² = ${formatarNumero(regressao.correlacao ** 2, 2)} (r = ${formatarSinal(regressao.correlacao, 2)})`;
    }

    function desenhar() {
        const pontos = pontosConsiderados();
        const estatisticas = calcularEstatisticas(pontos.map((p) => p.valor));
        const regressao = regressaoLinear(pontos.map((p) => ({ x: p.ano, y: p.valor })));

        const largura = svg.clientWidth;
        const altura = svg.clientHeight;
        const margem = { esquerda: 44, direita: 20, topo: 30, base: 36 };
        const minimo = 16;
        const maximo = 26;
        const cor = corDoTexto();
        const verde = corDaVariavel("--verde");
        const terracota = corDaVariavel("--terracota");
        const azul = corDaVariavel("--azul");

        const x = (ano) => margem.esquerda + 18 + ((ano - 2012) * (largura - margem.esquerda - margem.direita - 36)) / 9;
        const y = (v) => margem.topo + ((maximo - v) / (maximo - minimo)) * (altura - margem.topo - margem.base);

        let conteudo = "";
        for (let t = minimo; t <= maximo; t += 2) {
            conteudo += `<line x1="${margem.esquerda}" x2="${largura - margem.direita}" y1="${y(t)}" y2="${y(t)}" stroke="${cor}" stroke-opacity=".12"/>`;
            conteudo += `<text x="${margem.esquerda - 8}" y="${y(t) + 4}" text-anchor="end" class="texto-eixo" fill="${cor}">${t}</text>`;
        }

        if (opcoes.media) {
            conteudo += `<line x1="${margem.esquerda}" x2="${largura - margem.direita}" y1="${y(estatisticas.media)}" y2="${y(estatisticas.media)}" stroke="${azul}" stroke-width="2" stroke-dasharray="6 5"/>`;
            conteudo += `<text x="${largura - margem.direita}" y="${y(estatisticas.media) - 6}" text-anchor="end" class="rotulo-linha" fill="${azul}">média ${formatarNumero(estatisticas.media, 2)}</text>`;
        }

        if (opcoes.tendencia) {
            const inicio = regressao.intercepto + regressao.inclinacao * 2012;
            const fim = regressao.intercepto + regressao.inclinacao * 2021;
            conteudo += `<line x1="${x(2012)}" x2="${x(2021)}" y1="${y(inicio)}" y2="${y(fim)}" stroke="${terracota}" stroke-width="2.5"/>`;
            conteudo += `<text x="${x(2012) + 4}" y="${y(inicio) - 8}" class="rotulo-linha" fill="${terracota}">tendência</text>`;
        }

        conteudo += `<polyline points="${SERIE_EMISSOES.map((p) => `${x(p.ano)},${y(p.valor)}`).join(" ")}" fill="none" stroke="${cor}" stroke-width="3"/>`;

        SERIE_EMISSOES.forEach((ponto) => {
            const excluido = opcoes.excluir2020 && ponto.ano === 2020;
            const extremo = ponto.ano === 2014 || ponto.ano === 2020;
            conteudo += `<circle data-ano="${ponto.ano}" cx="${x(ponto.ano)}" cy="${y(ponto.valor)}" r="${excluido ? 9 : 7}" fill="${excluido ? "none" : extremo ? verde : cor}" stroke="${excluido ? terracota : "none"}" stroke-width="2.5" class="clicavel"/>`;
            if (largura > 520 || ponto.ano % 2 === 0) {
                const rotulo = largura > 520 ? ponto.ano : String(ponto.ano).slice(2);
                conteudo += `<text x="${x(ponto.ano)}" y="${altura - 10}" text-anchor="middle" class="texto-eixo" fill="${cor}">${rotulo}</text>`;
            }
        });

        svg.innerHTML = conteudo;
        atualizarPainel(estatisticas, regressao);
    }

    const botoes = { botaoMedia: "media", botaoTendencia: "tendencia", botaoExcluir2020: "excluir2020" };
    Object.entries(botoes).forEach(([id, opcao]) => {
        document.getElementById(id).addEventListener("click", (evento) => {
            opcoes[opcao] = !opcoes[opcao];
            evento.currentTarget.setAttribute("aria-pressed", opcoes[opcao]);
            desenhar();
        });
    });

    svg.addEventListener("mousemove", (evento) => {
        const ano = evento.target.dataset?.ano;
        if (!ano) return esconderDica(dica);
        const ponto = SERIE_EMISSOES.find((p) => p.ano === Number(ano));
        const estatisticas = calcularEstatisticas(SERIE_EMISSOES.map((p) => p.valor));
        const z = (ponto.valor - estatisticas.media) / estatisticas.desvioPadrao;
        posicionarDica(dica, evento, svg.parentNode, `${ano}: ${formatarNumero(ponto.valor, 2)} Mt · z = ${formatarSinal(z, 2)}`);
    });
    svg.addEventListener("mouseleave", () => esconderDica(dica));

    redesenharAoRedimensionar(svg, desenhar);
    return desenhar;
}

//============================== SETORES ===================================//
function inicializarSetoresEmissoes() {
    const container = document.getElementById("barrasSetores");

    container.innerHTML = "<h3>Participação de cada setor, 2021</h3>" + SETORES_EMISSOES.map(([setor, valor], i) => `
        <div>
            <p class="rotulo-barra">${escaparHtml(setor)}</p>
            <div class="trilho-horizontal">
                <div class="barra ${i > 1 ? "secundaria" : ""}" data-largura="${(valor / 55) * 85}"></div>
                <span class="valor">${formatarNumero(valor, 1)}%</span>
            </div>
        </div>`).join("");

    animarBarrasQuandoVisiveis(container);
}

function inicializarItem4() {
    inicializarSetoresEmissoes();
    return inicializarSerieEmissoes();
}
