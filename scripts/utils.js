//============================== FORMATAÇÃO ===================================//
function formatarNumero(valor, casas = 0) {
    if (valor === null || valor === undefined || isNaN(valor)) return "–";
    return valor.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

function formatarSinal(valor, casas = 1) {
    const sinal = valor > 0 ? "+" : valor < 0 ? "−" : "";
    return sinal + formatarNumero(Math.abs(valor), casas);
}

function escaparHtml(texto) {
    const trocas = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(texto).replace(/[&<>"']/g, (c) => trocas[c]);
}

//============================== CORES ===================================//
const sondaDeCor = document.createElement("i");
sondaDeCor.hidden = true;
document.body.appendChild(sondaDeCor);

function corDaVariavel(nome) {
    sondaDeCor.style.color = `var(${nome})`;
    return getComputedStyle(sondaDeCor).color;
}

function corDoTexto() {
    return getComputedStyle(document.body).color;
}

function misturarCores(corA, corB, proporcao) {
    const paraRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const a = paraRgb(corA);
    const b = paraRgb(corB);
    return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * proporcao).toString(16).padStart(2, "0")).join("");
}

//============================== ESTATÍSTICA ===================================//
function quantil(ordenados, proporcao) {
    const posicao = (ordenados.length - 1) * proporcao;
    const baixo = Math.floor(posicao);
    const alto = Math.ceil(posicao);
    return ordenados[baixo] + (ordenados[alto] - ordenados[baixo]) * (posicao - baixo);
}

function calcularEstatisticas(valores) {
    const ordenados = [...valores].sort((a, b) => a - b);
    const n = ordenados.length;
    const media = ordenados.reduce((soma, v) => soma + v, 0) / n;
    const desvioPadrao = Math.sqrt(ordenados.reduce((soma, v) => soma + (v - media) ** 2, 0) / (n - 1));

    return {
        n,
        media,
        mediana: quantil(ordenados, 0.5),
        desvioPadrao,
        q1: quantil(ordenados, 0.25),
        q3: quantil(ordenados, 0.75),
        minimo: ordenados[0],
        maximo: ordenados[n - 1],
        coeficienteVariacao: (desvioPadrao / media) * 100,
    };
}

function regressaoLinear(pontos) {
    const n = pontos.length;
    const mediaX = pontos.reduce((soma, p) => soma + p.x, 0) / n;
    const mediaY = pontos.reduce((soma, p) => soma + p.y, 0) / n;
    let sxy = 0, sxx = 0, syy = 0;

    for (const { x, y } of pontos) {
        sxy += (x - mediaX) * (y - mediaY);
        sxx += (x - mediaX) ** 2;
        syy += (y - mediaY) ** 2;
    }

    const inclinacao = sxy / sxx;
    return {
        inclinacao,
        intercepto: mediaY - inclinacao * mediaX,
        correlacao: sxy / Math.sqrt(sxx * syy),
    };
}

//============================== INTERFACE ===================================//
function redesenharAoRedimensionar(elemento, desenhar) {
    const observador = new ResizeObserver(desenhar);
    observador.observe(elemento);
    return observador;
}

function posicionarDica(dica, evento, container, texto, larguraMaxima = 200) {
    const limites = container.getBoundingClientRect();
    dica.textContent = texto;
    dica.style.display = "block";
    dica.style.left = Math.min(evento.clientX - limites.left + 12, limites.width - larguraMaxima) + "px";
    dica.style.top = evento.clientY - limites.top + 12 + "px";
}

function esconderDica(dica) {
    dica.style.display = "none";
}

function marcarBotaoAtivo(grupo, botaoAtivo) {
    grupo.forEach((botao) => botao.setAttribute("aria-pressed", botao === botaoAtivo));
}

function animarBarrasQuandoVisiveis(container) {
    const observador = new IntersectionObserver((entradas) => {
        for (const entrada of entradas) {
            if (!entrada.isIntersecting) continue;
            entrada.target.querySelectorAll("[data-largura]").forEach((barra) => {
                barra.style.width = barra.dataset.largura + "%";
            });
            observador.unobserve(entrada.target);
        }
    }, { threshold: 0.3 });

    observador.observe(container);
}
