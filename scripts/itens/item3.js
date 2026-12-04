//============================== DIMENSÕES E SÉRIE ===================================//
function inicializarDimensoesIps() {
    const container = document.getElementById("dimensoesIps");

    container.innerHTML = DIMENSOES_IPS.map((dimensao, i) => {
        const componentes = dimensao.componentes
            .map(([nome, indicadores]) => `<li><b>${escaparHtml(nome)}:</b> ${escaparHtml(indicadores)}</li>`)
            .join("");
        return `<button class="cartao-dimensao card" aria-expanded="${i === 0}"><h3>${escaparHtml(dimensao.nome)}</h3><ul>${componentes}</ul></button>`;
    }).join("");

    container.addEventListener("click", (evento) => {
        const cartao = evento.target.closest(".cartao-dimensao");
        if (!cartao) return;
        cartao.setAttribute("aria-expanded", cartao.getAttribute("aria-expanded") !== "true");
    });
}

function inicializarSerieIps() {
    const svg = document.getElementById("graficoIps");
    const dica = document.getElementById("dicaIps");

    function desenhar() {
        const largura = svg.clientWidth;
        const altura = svg.clientHeight;
        const margem = { esquerda: 40, direita: 30, topo: 40, base: 36 };
        const minimo = 58;
        const maximo = 67;
        const cor = corDoTexto();
        const verde = corDaVariavel("--verde");

        const x = (i) => margem.esquerda + 30 + (i * (largura - margem.esquerda - margem.direita - 60)) / (SERIE_IPS.length - 1);
        const y = (v) => margem.topo + ((maximo - v) / (maximo - minimo)) * (altura - margem.topo - margem.base);

        let conteudo = "";
        for (let t = minimo; t <= maximo; t += 3) {
            conteudo += `<line x1="${margem.esquerda}" x2="${largura - margem.direita}" y1="${y(t)}" y2="${y(t)}" stroke="${cor}" stroke-opacity=".12"/>`;
            conteudo += `<text x="${margem.esquerda - 8}" y="${y(t) + 4}" text-anchor="end" class="texto-eixo" fill="${cor}">${t}</text>`;
        }

        let comprimento = 0;
        for (let i = 1; i < SERIE_IPS.length; i++) {
            comprimento += Math.hypot(x(i) - x(i - 1), y(SERIE_IPS[i].valor) - y(SERIE_IPS[i - 1].valor));
        }

        const pontos = SERIE_IPS.map((p, i) => `${x(i)},${y(p.valor)}`).join(" ");
        conteudo += `<polyline points="${pontos}" fill="none" stroke="${cor}" stroke-width="3" stroke-dasharray="${comprimento}" stroke-dashoffset="${comprimento}">
            <animate attributeName="stroke-dashoffset" from="${comprimento}" to="0" dur="1.2s" fill="freeze"/></polyline>`;

        SERIE_IPS.forEach((ponto, i) => {
            const ultimo = i === SERIE_IPS.length - 1;
            const corPonto = ultimo ? verde : cor;
            conteudo += `<circle data-indice="${i}" cx="${x(i)}" cy="${y(ponto.valor)}" r="${ultimo ? 9 : 7}" fill="${corPonto}" class="clicavel"/>`;
            conteudo += `<text x="${x(i)}" y="${y(ponto.valor) - 16}" text-anchor="middle" class="rotulo-ponto" fill="${corPonto}">${formatarNumero(ponto.valor, 2)}</text>`;
            conteudo += `<text x="${x(i)}" y="${altura - 10}" text-anchor="middle" class="texto-eixo" fill="${cor}">${ponto.ano}</text>`;
        });

        conteudo += `<text x="${margem.esquerda}" y="18" class="texto-eixo" fill="${cor}">IPS do município (eixo começa em 58)</text>`;
        svg.innerHTML = conteudo;
    }

    svg.addEventListener("mousemove", (evento) => {
        const indice = evento.target.dataset?.indice;
        if (indice === undefined) return esconderDica(dica);
        const ponto = SERIE_IPS[indice];
        posicionarDica(dica, evento, svg.parentNode, `${ponto.ano}: ${formatarNumero(ponto.valor, 2)} (variação ${ponto.variacao})`);
    });
    svg.addEventListener("mouseleave", () => esconderDica(dica));

    redesenharAoRedimensionar(svg, desenhar);
    return desenhar;
}

//============================== RANKING POR BAIRRO ===================================//
function inicializarRankingIps() {
    const svg = document.getElementById("mapaRanking");
    const caminhos = criarMapa(svg);
    const destaques = {};

    MAIORES_IPS.forEach((item) => (destaques[item.bairro] = { grupo: "maiores", ...item }));
    MENORES_IPS.forEach((item) => (destaques[item.bairro] = { grupo: "menores", ...item }));

    function linhaRanking(item) {
        const ap = BAIRROS.find((b) => b.nome === item.bairro)?.ap || "";
        return `
            <div class="linha-ranking" data-bairro="${escaparHtml(item.bairro)}">
                <span class="posicao">${item.posicao}º</span>
                <div>
                    <div>${escaparHtml(item.bairro)} <small>· ${ap}</small></div>
                    <div class="barra-ranking" data-largura="${item.nota}"></div>
                </div>
                <span class="nota">${formatarNumero(item.nota, 2)}</span>
            </div>`;
    }

    document.getElementById("listaMaiores").innerHTML = MAIORES_IPS.map(linhaRanking).join("");
    document.getElementById("listaMenores").innerHTML = MENORES_IPS.map(linhaRanking).join("");

    function pintar(bairroEmFoco) {
        const corNeutra = corDaVariavel("--linha");
        const corMaiores = corDaVariavel("--verde");
        const corMenores = corDaVariavel("--terracota");

        caminhos.forEach((caminho) => {
            const bairro = bairroPorCodigo[caminho.dataset.codigo];
            const destaque = destaques[bairro.nome];
            pintarBairro(caminho, destaque ? (destaque.grupo === "maiores" ? corMaiores : corMenores) : corNeutra);
        });

        const emFoco = bairroEmFoco && BAIRROS.find((b) => b.nome === bairroEmFoco);
        desenharSelecao(svg, emFoco ? CAMINHOS_BAIRROS[emFoco.codigo] : null);
    }

    const linhas = [...document.querySelectorAll(".linha-ranking")];
    linhas.forEach((linha) => {
        const focar = () => {
            linhas.forEach((l) => l.classList.toggle("ativa", l === linha));
            pintar(linha.dataset.bairro);
        };
        linha.addEventListener("mouseenter", focar);
        linha.addEventListener("click", focar);
    });

    ativarDicaDoMapa(svg, document.getElementById("dicaRanking"), (bairro) => {
        const destaque = destaques[bairro.nome];
        return destaque ? `${bairro.nome}: IPS ${formatarNumero(destaque.nota, 2)} (${destaque.posicao}º)` : bairro.nome;
    });

    desenharContornos(svg, "ap");
    pintar();
    animarBarrasQuandoVisiveis(document.getElementById("ranking"));
    return () => pintar();
}

function inicializarItem3() {
    inicializarDimensoesIps();
    const redesenharSerie = inicializarSerieIps();
    const repintarRanking = inicializarRankingIps();
    return () => {
        redesenharSerie();
        repintarRanking();
    };
}
