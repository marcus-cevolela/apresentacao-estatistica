# Rio em Dados – A4 Estatística para Computação

Site da apresentação do trabalho A4, com os quatro itens (município, resiliência, IPS e emissões de GEE) a partir dos dados do DATA.RIO.

## Como abrir

Basta abrir o `index.html` no navegador (duplo clique). Não precisa de servidor.
A fonte Inter é carregada da internet; sem conexão, o site usa Segoe UI/Arial.

- **Apresentar**: tela cheia, uma seção por vez.
- **← →**: passam as telas. **Esc** sai do modo apresentação.

## Estrutura

```
index.html
styles/
    base.css           variáveis de cor, reset e componentes comuns
    cabecalho.css      barra de navegação
    abertura.css       tela inicial, integrantes e fontes
    mapa.css           camadas do mapa (bairros, contornos, seleção, rótulos)
    item1.css ... item4.css
    apresentacao.css   modo apresentação
scripts/
    dados/             bairros, geometria, contornos e indicadores
    utils.js           formatação, cores e estatística (média, quartis, regressão)
    mapa.js            desenho do mapa reaproveitado nos itens 1 e 3
    itens/             lógica de cada item
    navegacao.js       menu ativo, teclado e modo apresentação
    main.js            inicialização
```

## Grupo

- Enzo Hugo Silva Bentzen – 1260102286
- Luiz Miguel Bernardo Dias da Silva – 1260109076
- Marcus Vinícius Pereira Cevolela Correia – 1260109319
- Marlon da Silva Ramos – 1260102957
- Miguel Ferreira Constantino – 1260110212
- Pedro Henrique de Souza Maximino – 1260106390
