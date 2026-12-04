function montarBarrasDimensao(barras) {
    if (!barras) return "";

    const linhas = barras.linhas.map(([rotulo, valor], indice) => {
        const casas = valor % 1 ? 2 : 0;
        const texto = formatarNumero(valor, casas).replace(/,00$/, "") + barras.unidade;
        return `
            <div>
                <p class="rotulo-barra">${escaparHtml(rotulo)}</p>
                <div class="trilho-horizontal">
                    <div class="barra ${indice ? "secundaria" : ""}" data-largura="${(valor / barras.maximo) * 80}"></div>
                    <span class="valor">${texto}</span>
                </div>
            </div>`;
    }).join("");

    return `<div class="barras-horizontais">${linhas}</div>`;
}

function montarPainelDimensao(dimensao, indice) {
    const indicadores = dimensao.indicadores
        .map(([valor, rotulo]) => `<div class="indicador"><b>${escaparHtml(valor)}</b><span>${escaparHtml(rotulo)}</span></div>`)
        .join("");

    return `
        <div>
            <p class="kicker">Dimensão ${indice + 1} de 6</p>
            <h3>${escaparHtml(dimensao.titulo)}</h3>
            <p class="conceito"><b>Conceito:</b> ${escaparHtml(dimensao.conceito)}</p>
            ${montarBarrasDimensao(dimensao.barras)}
            <p class="destaque-escuro">${escaparHtml(dimensao.ressalva)}</p>
        </div>
        <div class="grade-indicadores">${indicadores}</div>`;
}

function inicializarItem2() {
    const seletor = document.getElementById("seletorDimensoes");
    const painel = document.getElementById("painelDimensao");

    seletor.innerHTML = DIMENSOES_RESILIENCIA.map(
        (d, i) => `<button class="botao-dimensao" data-indice="${i}" aria-pressed="${i === 0}"><small>${i + 1}</small>${escaparHtml(d.nome)}</button>`
    ).join("");

    const botoes = [...seletor.querySelectorAll(".botao-dimensao")];

    function mostrar(indice) {
        marcarBotaoAtivo(botoes, botoes[indice]);
        painel.classList.remove("entrando");
        void painel.offsetWidth;
        painel.classList.add("entrando");
        painel.innerHTML = montarPainelDimensao(DIMENSOES_RESILIENCIA[indice], indice);

        requestAnimationFrame(() => requestAnimationFrame(() => {
            painel.querySelectorAll("[data-largura]").forEach((barra) => {
                barra.style.width = barra.dataset.largura + "%";
            });
        }));
    }

    seletor.addEventListener("click", (evento) => {
        const botao = evento.target.closest(".botao-dimensao");
        if (botao) mostrar(Number(botao.dataset.indice));
    });

    mostrar(0);
}
