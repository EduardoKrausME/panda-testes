# Catálogo e atividades independentes

O catálogo JSON mantém a ordem e os caminhos das 30 atividades, e o index mantém os links para todas elas. A navegação de coleção, os botões anterior, próximo, catálogo e encerrar, a posição Atividade NN de 30 e seu CSS inline foram removidos das páginas de atividade para permitir incorporação individual no Moodle.

Cabeçalhos meramente identificadores foram removidos, mantendo os títulos, introduções e etiquetas temáticas pertinentes. Rodapés vazios foram removidos; créditos, fontes e avisos educacionais foram mantidos. Controles pedagógicos e links relacionados permanecem.

npm run navigation:sync remove elementos antigos caso reapareçam, sem recriar navegação. npm run test:navigation valida o catálogo, a ausência de elementos de coleção e a preservação do título. Playwright verifica as páginas diretamente e em iframe local. O catálogo não indica conclusão individual nem envia notas ao Moodle.

Os 21 cabeçalhos introdutórios também foram removidos por completo. A identificação do conteúdo permanece nos metadados e no nome acessível do main. As nove seções hero independentes não são cabeçalhos HTML e foram preservadas.

Os nove rodapés restantes também foram removidos. As referências da atividade 21 e os avisos de contexto das atividades 24 e 26 foram transferidos para a última seção de conteúdo. As 30 atividades não possuem rodapé HTML.
