function iniciarAplicacao() {
    const redesenhos = [inicializarItem1(), inicializarItem3(), inicializarItem4()];
    inicializarItem2();
    inicializarNavegacao();

    const esquemaEscuro = window.matchMedia("(prefers-color-scheme: dark)");
    esquemaEscuro.addEventListener("change", () => redesenhos.forEach((redesenhar) => redesenhar()));
}

iniciarAplicacao();
