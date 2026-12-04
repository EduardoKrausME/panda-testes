# Panda testes

12 atividades HTML interativas complementares a 10 vídeos, baseadas nas legendas disponíveis no Panda Video. As versões em inglês foram cruzadas com as respectivas versões em português devido a erros na legenda automática. Os conteúdos são complementares e não reproduzem integralmente as transcrições.

Abra `index.html` para ver o catálogo. Cada página pode ser incorporada por iframe de forma independente após publicação estática. Não inclui player, navegação global, rastreamento, dependências externas nem armazenamento de respostas. As atividades são formativas, não enviam notas ao Moodle.

Exemplo de embed (substitua o endereço pelo endereço publicado):

```html
<iframe src="https://eduardokrausme.github.io/panda-testes/atividades/10-dna-proteina-traducao.html" title="Do DNA à proteína" style="width:100%;height:650px;border:0" loading="lazy"></iframe>
```

A URL pressupõe que GitHub Pages esteja habilitado na raiz de master. Ajuste a altura do iframe conforme o ambiente.

| Atividade | Tipo | Vídeo |
|---|---|---|
| [A descoberta de Carlos Chagas](atividades/01-carlos-chagas-linha-do-tempo.html) | Linha do tempo | 001 - Carlos Chagas |
| [O nitrogênio que vem do ar](atividades/02-johanna-simulador-nitrogenio.html) | Simulador conceitual | 002 - Johanna Döbereiner |
| [Bertha Lutz, ciência e cidadania](atividades/03-bertha-lutz-associacao.html) | Associação de conceitos | 003 - Bertha Lutz |
| [Do veneno à pesquisa de medicamentos](atividades/04-rocha-silva-ferreira-cadeia.html) | Cadeia de causa e efeito | 004 - Maurício Rocha e Silva e Sérgio Ferreira |
| [Bertha Lutz — science vocabulary](atividades/05-bertha-lutz-english-vocabulary.html) | Vocabulário em inglês | 005 - Bertha Lutz (English version) |
| [Johanna Döbereiner — classify the evidence](atividades/06-johanna-english-classification.html) | Classificação em inglês | 006 - Johanna Döbereiner (English version) |
| [Malária além dos sintomas](atividades/07-luiz-hildebrando-caso.html) | Estudo de caso | 007 - Luiz Hildebrando |
| [Ciência, preconceito e cuidado](atividades/08-juliano-moreira-evidencias.html) | Mito ou evidência | 008 - Juliano Moreira |
| [O ciclo que mudou uma hipótese](atividades/09-maria-deane-ciclo.html) | Diagrama interativo | 009 - Maria Deane |
| [Do DNA à proteína](atividades/10-dna-proteina-traducao.html) | Laboratório de tradução | From_DNA_to_Protein_audioPortuguês2.mp4 |
| [DNA e proteínas em cartões](atividades/11-dna-proteina-flashcards.html) | Flashcards | From_DNA_to_Protein_audioPortuguês2.mp4 |
| [Vetor, parasito e doença](atividades/12-carlos-chagas-trio.html) | Desafio de identificação | 001 - Carlos Chagas |

## Validação

Execute `node --test tests/catalog.test.cjs` com Node.js 18 ou superior. Testes estruturais não substituem verificação de interação em navegador.
