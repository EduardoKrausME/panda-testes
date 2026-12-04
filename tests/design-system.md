# Design system — etapa 05

Fonte única: `assets/design-system.css`. Cada página mantém o CSS especializado original e recebe uma cópia inline idêntica do sistema, após o CSS local. Não há requisição extra de estilo, fontes remotas, dependência de JS nem importação de CSS. Para alterar o sistema, edite a fonte e execute `npm run design:sync`. O teste `npm run test:design` impede divergências entre as 30 cópias.

## Decisões visuais

Paleta clara: fundo #f4f7f8, superfícies brancas, texto #20333e, verde-petróleo #17665b para ações, cinza-azulado para elementos secundários. Tipografia do sistema, títulos de até 3rem, containers de 1160px, seções com raio de 12px, espaçamentos fluidos e estados de atenção/erro distintos. Os tokens têm prefixo --pv- para evitar colisão com variáveis locais usadas em ilustrações e simuladores.

A cascata prioriza o contrato semântico nos elementos de página; controles genéricos usam seletores de baixa especificidade, de modo que componentes especializados (flashcard, ações de classificação, respostas corretas/incorretas, diagramas e mapas) mantêm os estados locais. As atividades que já distinguem ação primária de escolha neutra mantêm essa hierarquia. Não se altera o player, layout interno de jogos, dimensões de SVG, textos, DOM ou scripts. Nenhum uso de !important.

## Validação

Os testes estáticos verificam a fonte e a sincronização de cada HTML; Playwright valida cores computadas, tipografia, bordas, containers e progresso em 390 e 1440 px, compara a propriedade display com a camada desabilitada e captura 60 screenshots de viewport para inspeção no artefato browser-audit. Os relatórios incluem diferenças de overflow, sem convertê-las em aprovação de responsividade. O CI continua executando os testes funcionais e de acessibilidade existentes. Players externos são isolados intencionalmente; screenshots não comprovam reprodução. A revisão visual humana, correções responsivas específicas, conformidade WCAG e homologação Moodle continuam em etapas próprias.
