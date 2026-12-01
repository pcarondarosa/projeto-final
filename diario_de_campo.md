# Diário de Campo — Port Alder

Registro do uso de IA no projeto final de Ciência de Dados. Os prompts abaixo foram enviados nesta conversa.

## Três prompts que ajudaram no projeto

### 1. Consultar as aulas antes de escolher o formato

**Módulos 06–09 — prototipação e desenvolvimento do painel**

> tendo o projeto final e as aulas que eu devo usar  me diga se dá para criar um saite sobre o projeto final

O pedido orientou a consulta ao material do curso e levou à escolha de um painel interativo com indicadores, filtros, tabela e gráficos. Isso conectou a ideia do site aos requisitos da entrega.

### 2. Revisar a implementação pelo plano

**Módulos 02 e 09 — revisão crítica e integração**

> Na pasta projeto final que tem na minha área de trabalho tem o plano.md, que deve ser seguido para implementar esse site. Revisa o que foi implementado e checa se tá de acordo com o plano. Se não tiver, eu quero que tu implemente conforme o plano. Eu gostei da estrutura e da funcionalidade do site, mas eu preciso que seja seguido à risca tudo que tá no plano.md.

O prompt indicou o arquivo que deveria orientar a revisão e registrou a preferência por manter a estrutura e as interações. Isso permitiu corrigir a base, as métricas e a dependência da internet sem refazer a experiência de navegação.

### 3. Iniciar a análise estatística no ponto previsto

**Módulo 02 — análise estatística e revisão com IA**

> pode seguir com a etapa 2 agora

O número da etapa retomou um plano que já fixava perguntas, recortes e entregável. O [PR #3](https://github.com/pcarondarosa/projeto-final/pull/3) registrou a análise e conferiu, entre outros pontos, o efeito de comparar 2027 e 2028 com coberturas diferentes.

## Um erro da IA e a correção

**Módulos 07–09 — do protótipo ao painel**

> poderia criar o site só para eu ter uma  base de como vai ficar

A primeira versão abriu como um painel de vendas de uma loja fictícia. A IA havia procurado o plano apenas entre os arquivos presentes na pasta e adotou um tema genérico. Ao conferir o histórico do Git, encontrou o plano de Port Alder e trocou o exemplo por um painel de hotéis. A revisão seguinte, pedida no segundo prompt, substituiu os valores ilustrativos pelos JSONL do curso e passou a carregar o Chart.js localmente.

## Um aprendizado e onde foi aplicado

**Módulos 02 e 09 — revisar indicadores e cálculos**

Na análise pedida no terceiro prompt, o ADR de um recorte passou a ser calculado como receita de hospedagem total dividida pelo total de quartos vendidos. Fazer uma média simples dos ADRs dá o mesmo peso a noites com volumes de vendas diferentes. A mesma lógica foi aplicada na validação do painel. Os dados exportados guardam os componentes em centavos e as contagens de quartos, assim os indicadores podem ser recalculados após cada filtro. Na revisão, o mesmo cuidado orientou o RGI e os índices do mapa ARI × MPI. Para conferir os pesos e os três desfechos por ação, comparamos os agregados exportados com consultas independentes no SQLite e os indicadores com os JSONL.

[Módulo 10 — Projeto Integrador e Diário de Campo](https://labeduc.github.io/ciencia-de-dados/05_dev_com_ai/modulo10_projeto_integrador/CONTEUDO.html)
