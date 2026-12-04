# Panda Videos — atividades educacionais

Coleção de 30 páginas HTML independentes com 10 vídeos originais da Panda Videos.

- Catálogo: https://eduardokrausme.github.io/panda-testes/
- Inventário de atividades e vídeos: [catalog.json](catalog.json).
- Validação: [tests/README.md](tests/README.md).

## Incorporação no Moodle

Use a URL HTTPS da atividade publicada como recurso URL ou iframe em uma página cujo editor e política de segurança permitam iframes.

```html
<iframe
  src="https://eduardokrausme.github.io/panda-testes/30-jornada-conhecimento/"
  title="A grande jornada do conhecimento científico"
  style="width:100%;height:850px;border:0"
  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
  allowfullscreen
  loading="lazy"></iframe>
```

O JavaScript executa no documento remoto, e não no editor do Moodle. A cópia do HTML integral pelo catálogo é uma exportação do código-fonte, não uma garantia de execução quando colado em um editor Moodle: o filtro HTML pode remover scripts e os links relativos dependem da hospedagem. Para outra hospedagem, preserve a estrutura de diretórios.

Verifique CSP/frame-src, restrições de domínio do player Panda, tela cheia, acessibilidade, áudio, downloads e políticas do ambiente Moodle com uma conta de aluno. Não desabilite a sanitização de HTML nem amplie permissões globais apenas para permitir esta coleção. Os resultados são locais à sessão; não há integração automática com notas, conclusão, SCORM ou xAPI.

## Escopo da auditoria

O CI usa Chromium e isola os players de terceiros. Os testes de iframe incluem uma origem diferente da atividade, mas não constituem homologação em uma instalação Moodle real. O teste HTTP externo distingue disponibilidade de URL de reprodução efetiva e não verifica a qualidade das legendas. Os resultados axe automatizados não constituem certificação WCAG. As medidas de tamanho HTML e carregamento local excluem mídia remota e não equivalem a Core Web Vitals em produção.

Para validar: Node 22, `npm install --ignore-scripts`, `npx playwright install chromium`, `npm test`. Para tratar achados axe/HTML como bloqueantes use `STRICT_AUDIT=1 npm test`.
