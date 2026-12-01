# Plano inicial — Inteligência de Receita para os Hotéis de Port Alder

**Status:** etapas 01 a 06 integradas na main. A revisão da entrega amplia o painel, acrescenta o bônus de Mongita e inclui material de apresentação e um guia de reprodução.

O projeto vai responder à diretoria da associação como os 14 hotéis se comparam com seus concorrentes diretos, o que foi observado na semana seguinte às decisões de preço e como as avaliações se relacionam com o desempenho financeiro. Os dados são sintéticos e cobrem 2027–2028. Data e formato individual ou em dupla dependem da definição do professor.

Fontes: [enunciado](https://github.com/labeduc/trabalho-final/blob/main/docs/enunciado-trabalho-final.md), [dicionário e regras do dataset](https://github.com/labeduc/trabalho-final/blob/main/dados/README.md) e [conteúdo programático de @aulas](https://github.com/labeduc/ciencia-de-dados/blob/main/CONTEUDO_PROGRAMATICO.md). Os caminhos de aulas abaixo são relativos à raiz de `@aulas`.

## Repositório e fluxo de trabalho

- Usar `projeto-final` como repositório próprio e versionar este plano e o `AGENTS.md` no commit inicial de `main`. O repositório clonado `trabalho-final` é a fonte do enunciado e dos dados.
- Após revisão, configurar o remoto próprio com visibilidade privada como proposta inicial. Cada bloco abaixo sai da `main` atualizada em uma branch nova. Cada item numerado dentro do bloco descreve um commit independente. Ao terminar o bloco, executar as verificações, publicar a branch e abrir um PR para `main` com escopo, aulas consultadas, evidências e limitações. A etapa dependente parte da `main` após a integração do PR anterior.
- Proposta de ferramentas: Python, Jupyter e Pandas para análise, SQLite para o banco, Matplotlib/Seaborn e Plotly para os gráficos em Python, HTML/CSS/JavaScript e Chart.js para o painel. O README principal terá autoria, ferramentas e instruções para obter os dados, reproduzir os notebooks e abrir o painel.
- Em cada PR, registrar o uso relevante de IA enquanto acontece. Usar Contexto, Objetivo, Detalhes e Formato para os requisitos, seguir o ciclo requisito → gerar → entender → revisar e conferir resultados por cálculo próprio ou amostra manual. Registrar prompt, resultado, verificação e correção quando houver.

## Sequência de implementação

### 01 · Exploração e preparação (10%) — `etapa/01-exploracao`

**Aulas:** Python 02–05 em `01_python/` (tipos, condicionais, listas/dicionários e funções). Visualização 02–05 e prática 05 em `03_visualizacao/` (notebook, formato longo/largo, leitura, transformação e Pandas).

1. Documentar ambiente, procedência e obtenção dos dados. Carregar os sete JSONL em `notebooks/01_exploracao.ipynb` e criar uma função própria de inspeção, chamada em várias tabelas. Registrar dimensões, granularidade, tipos de cada coluna e nulos, comparando os volumes com o dicionário.
2. Converter datas e ajustar tipos com decisões explicadas no notebook. Identificar chaves e cardinalidades candidatas, testar unicidade e cobertura de junções e derivar uma visão longa da lista de comodidades para contar hotéis com restaurante. Preservar os originais e classificar ausências esperadas e anomalias.

**Aceite:** notebook reproduzível do início ao fim, contagens reconciliadas, função reutilizada e justificativas de preparação documentadas.

### 02 · Estatística (15%) — `etapa/02-estatistica`

**Aulas:** `02_estatistica/material_teorico.md`, capítulos 2–6 e 8–10 para organização, frequências, média/mediana, dispersão, correlação e extrapolação.

1. Em `notebooks/02_estatistica.ipynb`, calcular ocupação típica por tier, comparar média e mediana e justificar a escolha. Medir a variação de ADR ao longo do ano por tier com unidade, período e desvio padrão explícitos. Produzir frequências absoluta, relativa e acumulada das notas de 1 a 5 e a proporção de notas até 3.
2. Comparar ocupação e ADR por mês e dia da semana. Medir diferenças entre noites com e sem evento no mercado e por tier, informando tamanho dos grupos, pontos percentuais e USD.
3. Comparar correlação ocupação–ADR geral e por tier, nota média–resultado financeiro na mesma hotel-semana e cada uma das seis notas parciais com a geral. Registrar tamanhos de amostra, tratamento de ausências e possíveis fatores de confusão. Extrapolar a receita anual de um hotel para 2029 pela variação entre os dois anos, após conferir cobertura temporal. Explicitar sensibilidade, sazonalidade, janela curta e natureza sintética. Escrever conclusão de até uma página.

**Aceite:** tabelas reproduzíveis, medidas e denominadores justificados e interpretações proporcionais aos dados.

### 03 · Modelagem e banco de dados (15%) — `etapa/03-banco`

**Aulas:** `04_banco_dados/aulas/`, aulas 01–03 e SQL Island, para consultas, junções, restrições e normalização. `03_visualizacao/aula-14/index.ipynb` para integração Python e banco.

1. Desenhar o ER antes do esquema físico, com as sete entidades, granularidade, PKs, FKs e cardinalidades. Justificar o tratamento de redundâncias como nome e tier do hotel. Exportar o diagrama em imagem para `banco/`.
2. Criar o esquema SQLite e a carga reproduzível em Python. Validar unicidade, restrições, contagens e ausência de órfãos, incluindo avaliações, decisões e registros diários. Entregar o arquivo SQLite em `banco/` com instruções de reconstrução.
3. Em `notebooks/03_banco_de_dados.ipynb`, responder em SQL e interpretar o ranking anual por receita total, ocupação e ADR médios por tier e estação (com calendário declarado), hotéis com mais de 30% de notas 1–2, volume/nota média/ação de recuperação dos cenários, proporção de resultado `better` para cada ação de preço, taxa e tempo médio de resposta por faixa de nota. Incluir uma pergunta própria com JOIN, GROUP BY e HAVING, por exemplo quais hotéis têm maior proporção de semanas com RGI abaixo de 100 dentro de cada tier, entre os que têm um mínimo justificado de semanas.

**Aceite:** banco carregável a partir dos dados originais, integridade demonstrada e consultas interpretadas com denominadores verificáveis. Bônus de até 5% pode virar PR independente após o escopo obrigatório, com avaliações em Mongita e justificativa do modelo documental (Banco de Dados 04).

### 04 · Visualização em Python (20%) — `etapa/04-visualizacao`

**Aulas:** `03_visualizacao/`, aulas 01, 06–10, 12–13 e 15–17 para seleção de gráfico, barras, séries, dispersão, pizza, acabamento, Sankey, nuvem, Plotly e revisão com IA.

1. Em `notebooks/04_visualizacao.ipynb`, fazer barras em painéis para ocupação, ADR e RevPAR por tier, séries de ocupação e ADR ao longo dos dois anos com indicação dos eventos, dispersão ARI × MPI por hotel com referência 100 em ambos os eixos e distribuição de desvio percentual ante MARS por tier ou hotel.
2. Fazer barras ordenadas para a frequência dos 11 cenários, após avaliar a legibilidade de pizza conforme a Aula 09. Criar Sankey cenário → faixa de nota, nuvens comparáveis de avaliações positivas e negativas com critérios de texto explícitos e uma série ou dispersão adicional interativa em Plotly com filtros ou tooltips que identifiquem hotel, tier e métrica.

**Aceite:** oito visualizações no mínimo, com justificativa do tipo e uma ou duas frases interpretativas em cada, títulos informativos, unidades, paleta coerente e checagem das agregações com os notebooks anteriores.

### 05A · UX e dados do painel (parte dos 20%) — `etapa/05a-painel-prototipo-dados`

**Aulas:** `05_dev_com_ai/`, módulos 01, 02, 06 e 09 para requisitos, revisão, prototipação e preparação de dados.

1. Documentar o público (diretoria) e três decisões a apoiar: priorizar hotéis abaixo dos pares, identificar ações de preço que merecem investigação e priorizar problemas nas avaliações. Criar wireframe desktop e celular com cabeçalho, KPIs, gráficos, filtros, tabela e rodapé. Revisar hierarquia, agrupamento e leitura em telas pequenas.
2. Criar exportador Python a partir dos resultados validados. Usar hotel × mês para desempenho e hotel × período × categoria para contagens de ações e avaliações, conforme a necessidade dos gráficos. Definir como semanas e avaliações entram nos períodos. Manter numeradores e denominadores para recalcular os indicadores sob filtros. Medir o tamanho da saída e documentar campos e granularidades.

**Aceite:** wireframe revisável e exportação reproduzível com dados suficientes para todos os filtros e componentes.

### 05B · Página e validação do painel (restante dos 20%) — `etapa/05b-painel-interface`

**Aulas:** `05_dev_com_ai/`, módulos 07–09 para HTML semântico, CSS responsivo, DOM, eventos, Chart.js e estados de erro.

1. Montar `dashboard/index.html`, `style.css` e `script.js`. Ligar filtros de hotel, tier e ano a uma seleção comum que atualize simultaneamente KPIs, gráficos e tabela gerada dos dados. Proposta de KPIs para revisão: ocupação, ADR, RevPAR e receita total. Proposta de gráficos: evolução do desempenho, proporção de `better` por ação e distribuição das avaliações.
2. Entregar o arquivo resumido gerado em JavaScript como script local e distribuir Chart.js localmente com licença, para abrir o HTML diretamente no navegador sem instalação. Tratar resultado vazio, incluir fonte e aviso de dados sintéticos no rodapé e conferir legibilidade, teclado e layout em desktop e celular. Verificar console e reconciliar pelo menos dois KPIs com o notebook no total e em recortes filtrados.

**Aceite:** pelo menos quatro KPIs calculados, três gráficos Chart.js, tabela dinâmica, filtro compartilhado, estado vazio e funcionamento direto no navegador com console sem erros.

### 06 · Diário, relatório e apresentação (10% + 10%) — `etapa/06-entrega`

**Aulas:** `05_dev_com_ai/modulo10_projeto_integrador/CONTEUDO.md`, revisão final, diário e roteiro de demonstração.

1. Consolidar `diario_de_campo.md` em 1–2 páginas com três prompts reais e por que funcionaram, um erro real com detecção e correção e um aprendizado com aplicação.
2. Entregar `relatorio_executivo.pdf` de até duas páginas, com respostas às três perguntas da diretoria, números e gráficos rastreáveis e limitações.
3. Preparar `apresentacao.md` como roteiro de demo ao vivo de 3–5 minutos, com público, demonstração, principal descoberta e destaque do diário. Cronometrar e conferir a entrega a partir de uma cópia limpa do repositório.

**Aceite:** o README leva a todos os entregáveis, a narrativa coincide com os resultados e o roteiro cabe no tempo. A apresentação à turma ocorre na última aula.


## Revisão da entrega

Os PRs 01–07 cobriram o escopo obrigatório do plano inicial. Na revisão, a demonstração do professor serviu de referência para a cobertura das informações. A apresentação do painel usa a estrutura, os textos e a identidade visual de Port Alder.

1. Registrar [os requisitos em CODeF](dashboard/REQUISITOS.md), revisar o wireframe e manter os filtros existentes. Incluir RGI, nota média e participação de notas 1–2, mapa ARI × MPI, os três resultados observados por ação, alternância entre notas e cenários e detalhamento por hotel e por mês. Reconciliar os dados com SQLite e os JSONL e conferir o arquivo local no navegador.
2. Implementar o bônus com [Mongita](notebooks/06_bonus_mongita.ipynb) em disco. Justificar a estrutura dos documentos, consultar as avaliações e verificar a persistência, a recarga e a equivalência com SQLite.
3. Vincular o README aos três slides, ao Diário de Campo e ao relatório executivo. Usar o navegador local na demonstração de 3–5 minutos.
4. Validar a reprodução com os sete arquivos presentes na entrega. Documentar os hashes, a inicialização em Windows, macOS e Linux, a reconstrução do SQLite e a exportação do painel. Entregar pelo repositório ou por ZIP. O professor precisa definir a data, o formato individual ou em dupla e o meio de acesso à entrega.

## Armadilhas do dataset e como verificar

- **Concorrência por tier.** Comparar preços com o comp-set do próprio hotel e verificar a exclusão do hotel na construção do MARS. Comparações gerais no notebook de estatística vêm acompanhadas de recortes por tier. ARI e MPI usam o comp-set como referência 100. MARS é uma referência de diária, com posição 1 indicando alinhamento.
- **Ausências esperadas.** Preservar os nulos de `flow_through` nas primeiras 52 semanas, as notas semanais ausentes quando houve zero avaliações e a ausência de decisão na última semana de cada hotel. Conferir 104 semanas e 103 decisões por hotel. Separar zero de ausente em análises, banco e painel.
- **Ponderações.** Usar métricas do comp-set fornecidas, que têm ponderação por quartos para ocupação e por diárias de quartos para ADR. Considerar arredondamento ao validar identidades. Para KPIs agregados dos hotéis, calcular ocupação, ADR e RevPAR com somas dos componentes e seus denominadores próprios. Rotular explicitamente médias simples usadas para descrever a observação típica.
- **Resultado observado.** `better` descreve mudança do RevPAR da semana seguinte em relação à semana da call, conforme a banda de 1,5% do dataset. Calcular a proporção dentro de cada ação, com contagens ao lado, e discutir sazonalidade, eventos e composição. Aplicar a mesma cautela à correlação entre nota e receita.
- **Ruído de rótulos.** O dicionário documenta 3% de inversões nos rótulos de recomendação. Preservar os rótulos originais e, se a regra for reproduzida, registrar divergências como diagnóstico.
- **Granularidade.** Validar chaves e cardinalidades antes de juntar dados. Agregar ao nível hotel–semana antes de relacionar avaliação e finanças semanais. Usar o diário para receita por ano civil e verificar o calendário disponível. Conferir se as junções preservam totais e evitar dupla contagem entre fatos diários e semanais.

## Estrutura prevista

```text
projeto-final/
  AGENTS.md
  PLANO.md
  README.md
  dados/                  instruções de obtenção, versão e atribuição CC BY 4.0
  notebooks/              exploração, estatística, SQLite, visualização, validação do painel e Mongita
  banco/                  diagrama ER, SQLite e arquivos necessários à reconstrução
  dashboard/              HTML, CSS, JS, dados resumidos e wireframe
  diario_de_campo.md
  relatorio_executivo.pdf
  requirements.txt
  apresentacao.md
  apresentacao.pptx
  apresentacao.pdf
```
