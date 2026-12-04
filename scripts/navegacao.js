function inicializarNavegacao() {
    const telas = [...document.querySelectorAll(".tela")];
    const linksMenu = [...document.querySelectorAll(".menu-itens a")];
    const botaoApresentar = document.getElementById("botaoApresentar");
    let telaAtual = 0;

    const observador = new IntersectionObserver((entradas) => {
        for (const entrada of entradas) {
            if (!entrada.isIntersecting) continue;
            telaAtual = telas.indexOf(entrada.target);
            const item = entrada.target.dataset.item;
            linksMenu.forEach((link) => link.classList.toggle("ativo", link.dataset.item === item));
        }
    }, { rootMargin: "-45% 0px -45% 0px" });

    telas.forEach((tela) => observador.observe(tela));

    function irPara(deslocamento) {
        telaAtual = Math.max(0, Math.min(telas.length - 1, telaAtual + deslocamento));
        telas[telaAtual].scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function alternarApresentacao() {
        const ativo = document.body.classList.toggle("modo-apresentacao");
        botaoApresentar.setAttribute("aria-pressed", ativo);

        if (ativo) {
            document.documentElement.requestFullscreen?.().catch(() => {});
            telas[telaAtual].scrollIntoView();
        } else if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
        }
    }

    document.addEventListener("keydown", (evento) => {
        if (evento.target.matches("input")) return;

        if (["ArrowRight", "PageDown"].includes(evento.key)) {
            evento.preventDefault();
            irPara(1);
        } else if (["ArrowLeft", "PageUp"].includes(evento.key)) {
            evento.preventDefault();
            irPara(-1);
        } else if (evento.key === "Escape" && document.body.classList.contains("modo-apresentacao")) {
            alternarApresentacao();
        }
    });

    botaoApresentar.addEventListener("click", alternarApresentacao);
}
