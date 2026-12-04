# Contrato HTML das atividades — etapa 04

Versão do contrato: 1. As 30 atividades seguem a mesma identificação e semântica, conservando o HTML autônomo e o layout legado nesta etapa.

- `body[data-activity-id][data-activity-schema="1"]`: identificação numérica idêntica ao catálogo e versão do contrato.
- `main[data-activity-region="main"]`: conteúdo principal, associado ao único H1 `#activity-title`.
- `header[data-activity-region="header"]`: cabeçalho existente; o atributo `data-activity-intro="true"` marca o cabeçalho ou a seção hero que contém o título e a introdução.
- `section[data-activity-region="section"]`: seções em ordem documental, com `data-activity-section="01"` etc. Cada uma é nomeada pelo primeiro H2 via aria-labelledby; IDs existentes são mantidos.
- `data-activity-media="true"`: seção que contém iframe ou container do player criado dinamicamente. Uma seção pode ter outras interações, não apenas vídeo.
- `data-activity-region="navigation"` e `data-activity-region="footer"`: regiões existentes. `data-activity-closing="true"` identifica a região final. Não cria links ausentes (etapa 07).
- Metadados: UTF-8, idioma pt-BR, viewport, título original e descrição derivada do parágrafo introdutório em português.
- CSS inline no head; JavaScript inline após o main, no body, sem módulos compartilhados obrigatórios ou dependências novas. Mantém os blocos originais byte a byte.

Três topologias físicas são aceitas para preservar a renderização: cabeçalho dentro do main; cabeçalho/main/rodapé irmãos; cabeçalho compacto e seção hero dentro do main. Não se altera ordem ou aninhamento dos elementos. A etapa 05 poderá usar os novos atributos como seletores para a identidade visual, sem depender das classes legadas. Os IDs de seção são locais a cada documento, não identificadores globais.

Migração inicial sobre o commit 5ed82808e686f4fdef8cd4f8b56a21e5a42e993d: `tests/architecture-transform.mjs` contém a transformação conservadora de uso único para esse formato de origem, com verificação reversível do arquivo completo e comparação byte a byte dos blocos script, style, SVG e iframe. Não é um formatador HTML genérico nem deve ser reaplicada sobre as páginas migradas. A estrutura é validada continuamente por parse5 e Playwright; não se congela o conteúdo com hashes, para permitir as próximas melhorias.

Executar `npm run test:architecture` e `npm run test:browser`. O relatório `architecture.json` informa seções, mídia, fechamento e blocos por atividade. Nenhum resultado prova conformidade WCAG completa, identidade visual ou homologação real no Moodle.


Atualização: cabeçalhos apenas identificadores e navegação de coleção foram removidos. O título e a introdução continuam obrigatórios; o cabeçalho semântico só existe se contiver a introdução. Rodapé é opcional e contém apenas conteúdo pertinente, como créditos e referências. Consulte tests/navigation.md.

Atualização: o cabeçalho introdutório HTML foi removido nas 21 atividades que o utilizavam. O main recebe aria-label com o título anterior; as nove seções hero independentes permanecem com H1 e aria-labelledby. Os avisos didáticos das atividades 06 e 10 permanecem na primeira seção. Não há cabeçalhos de coleção nas atividades.

Atualização: as 30 atividades não possuem footer nem região de fechamento data-activity-closing. Referências e avisos relevantes estão nas seções de conteúdo.
