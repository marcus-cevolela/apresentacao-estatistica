const FATOR_LONGITUDE = Math.cos((22.9 * Math.PI) / 180);
const TAMANHO_ROTULO = { ap: 15, rp: 11, ra: 8 };

const bairroPorCodigo = Object.fromEntries(BAIRROS.map((bairro) => [bairro.codigo, bairro]));

function projetarPonto(xInteiro, yInteiro) {
    const longitude = xInteiro / 1e4 - 44;
    const latitude = yInteiro / 1e4 - 23;
    const x = (longitude + 43.8) * FATOR_LONGITUDE * 1000;
    const y = (-22.74 - latitude) * 1000;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
}

function montarCaminho(geometria) {
    return geometria
        .split(";")
        .map((anel) => {
            let x = 0;
            let y = 0;
            const pontos = anel.split(" ").map((par) => {
                const [dx, dy] = par.split(",");
                x += Number(dx);
                y += Number(dy);
                return projetarPonto(x, y);
            });
            return "M" + pontos.join("L") + "Z";
        })
        .join("");
}

const CAMINHOS_BAIRROS = Object.fromEntries(
    BAIRROS.map((bairro) => [bairro.codigo, montarCaminho(GEOMETRIA_BAIRROS[bairro.codigo])])
);

function criarMapa(svg) {
    const bairros = BAIRROS.map(
        (bairro) => `<path data-codigo="${bairro.codigo}" fill-rule="evenodd" d="${CAMINHOS_BAIRROS[bairro.codigo]}"></path>`
    ).join("");

    svg.innerHTML = `
        <g class="camada-bairros">${bairros}</g>
        <g class="camada-contornos"></g>
        <g class="camada-selecao"></g>
        <g class="camada-rotulos"></g>`;

    return [...svg.querySelectorAll(".camada-bairros path")];
}

function pintarBairro(caminho, cor) {
    caminho.dataset.cor = cor;
    caminho.setAttribute("fill", cor);
    caminho.setAttribute("stroke", cor);
}

function destacarBairro(caminho, destacado) {
    const original = caminho.dataset.cor;
    const cor = destacado || !original.startsWith("#") ? original : misturarCores(original, "#FFFFFF", 0.62);
    caminho.setAttribute("fill", cor);
    caminho.setAttribute("stroke", cor);
}

function desenharContornos(svg, nivel, { comRotulos = true, fino = false } = {}) {
    const contornos = Object.values(CONTORNOS[nivel]);
    const camadaContornos = svg.querySelector(".camada-contornos");

    camadaContornos.innerHTML = contornos.map((c) => `<path d="${c.caminho}"></path>`).join("");
    camadaContornos.classList.toggle("fino", fino);

    svg.querySelector(".camada-rotulos").innerHTML = comRotulos
        ? contornos.map((c) => `<text x="${c.x}" y="${c.y}" font-size="${TAMANHO_ROTULO[nivel]}">${escaparHtml(c.rotulo)}</text>`).join("")
        : "";
}

function desenharSelecao(svg, caminhoSvg) {
    svg.querySelector(".camada-selecao").innerHTML = caminhoSvg ? `<path d="${caminhoSvg}"></path>` : "";
}

function ativarDicaDoMapa(svg, dica, textoDoBairro) {
    const container = svg.parentNode;

    svg.addEventListener("mousemove", (evento) => {
        const codigo = evento.target.dataset?.codigo;
        if (!codigo) return esconderDica(dica);
        posicionarDica(dica, evento, container, textoDoBairro(bairroPorCodigo[codigo]), 220);
    });

    svg.addEventListener("mouseleave", () => esconderDica(dica));
}
