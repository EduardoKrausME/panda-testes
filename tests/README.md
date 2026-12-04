# Qualidade das atividades — etapa 01

Node 22: `npm install --ignore-scripts`, `npx playwright install chromium`, `npm test`. Para dependências externas: `npm run test:external`.

Três jobs independentes. Falhas de estrutura, sintaxe, embeds, links locais, interações e erros JS não capturados são bloqueantes. Achados do parser HTML, navegação ausente, acessibilidade axe e overflow são registrados sem bloquear nesta etapa; use `STRICT_AUDIT=1 npm test` ou workflow_dispatch com strict_audit para torná-los bloqueantes. Nenhuma violação é omitida por baseline.

Uma interação explícita por atividade, seis larguras, axe em duas larguras, links e IDs em runtime e carregamento em iframe local. Não equivale a percorrer integralmente todos os jogos, homologar no Moodle ou certificar WCAG. O inventário é uma fotografia dos dez embeds consultados na API; não há credenciais. Os testes locais isolam a rede externa deliberadamente (inclusive players). O job externo verifica HTTP e diferencia erros/restrições de terceiros; não prova reprodução, CORS de áudio nem autorização em um domínio Moodle.

Artefatos JSON, relatório HTML Playwright e traces de falha são publicados pelo Actions. Dependências diretas fixadas; lockfile ainda não gerado. Nenhum conteúdo pedagógico alterado.

Etapa 03: `npm run test:science` executa regressões numéricas diretamente sobre as funções dos HTMLs, sem DOM. `tests/science-review.md` registra o escopo por atividade. O teste Playwright adicional verifica as curvas e tabela da atividade 23.

Etapa 04: `npm run test:architecture` valida o contrato semântico das 30 páginas e gera `audit-results/architecture.json`. Playwright verifica nomes acessíveis e montagem dos players. Consulte `tests/architecture.md`.

Regra editorial das atividades: não usar travessões, meias-riscas ou aspas tipográficas, nem dois-pontos em títulos e cabeçalhos. Usar aspas retas, intervalos com a e conservar hífens, sinais matemáticos, horários, URLs e sintaxe do código. A validação estática verifica os 30 HTMLs e campos de títulos e perguntas em scripts; não substitui a revisão humana dos textos gerados em execução.

Etapa 05: `npm run design:sync` atualiza as cópias inline de `assets/design-system.css`; `npm run test:design` valida sincronização e contrato. Playwright gera 60 screenshots e relatórios computados. Consulte `tests/design-system.md`.

Etapa 06: `npm run test:player` valida o contrato Panda; `npm run player:sync` sincroniza as fontes CSS/JS inline. Apenas os controles nativos são apresentados; os testes impedem o retorno de avisos, recarga ou links externos do player. Consulte `tests/player.md`.

Etapa 07 (revisada): o catálogo mantém a ordem das 30 atividades. `npm run navigation:sync` remove a navegação de coleção dos HTMLs e `npm run test:navigation` verifica páginas independentes, títulos e links do catálogo. Consulte `tests/navigation.md`.

Etapa 08: `npm run responsive:sync` atualiza a camada responsiva inline; `npm run test:responsive` verifica o contrato. Consulte `tests/responsive.md`.
