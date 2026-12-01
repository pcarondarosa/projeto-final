# Apresentação — Inteligência de receita em Port Alder

**Público:** turma, no papel de diretoria da associação hoteleira. **Formato:** demonstração ao vivo no navegador, com a página aberta pelo arquivo local. Use os [slides editáveis](apresentacao.pptx), os [slides em PDF](apresentacao.pdf) e o [relatório executivo](relatorio_executivo.pdf) como apoio.

Abra [dashboard/index.html](dashboard/index.html) antes de começar. Deixe os filtros no estado inicial. As falas abaixo podem ser lidas durante a navegação.

## Abertura · 0:00 a 0:45

**Na tela:** slide de abertura e visão geral com os seis indicadores.

> O painel foi feito para uma diretoria que precisa escolher onde investigar desempenho, decisões de preço e problemas de hóspedes. A base cobre catorze hotéis fictícios de Port Alder, em 2027 e 2028. No total, ela registra cerca de 236 milhões de dólares de receita, somando hospedagem e receitas adicionais. A ocupação foi de 70,7%, com ADR de 223,79 dólares e RevPAR de 158,25 dólares. O ADR é a diária média por quarto vendido. O RevPAR distribui a receita de hospedagem por todos os quartos disponíveis. Vou mostrar como o painel ajuda a usar essas medidas.

## Concorrentes diretos · 0:45 a 1:40

**Na tela:** use o slide 2 como apoio. No painel, selecione **upscale** e confira a tabela em **Por hotel**, ordenada por **Menor RGI**. Escolha **Seabright Grand** e **2028**. Mostre o RevPAR frente aos pares e a posição no mapa ARI × MPI.

> No segmento upscale, a tabela ordenada por menor RGI destaca os registros que mais ficaram abaixo dos concorrentes. A referência é cem. Um RGI de noventa indica um RevPAR cerca de dez por cento abaixo dos pares. O Seabright Grand ilustra a descoberta que mais mudou a leitura do mercado. Ele foi o segundo hotel por receita total nos dois anos, mas seu RevPAR ficou abaixo dos pares nas 104 semanas observadas. O gráfico agora mostra a distância mês a mês para esse hotel em 2028. A receita absoluta ajuda a entender o tamanho da operação. A comparação por quarto disponível ajuda a decidir onde vale investigar o desempenho.

## Ações de preço e avaliações · 1:40 a 2:45

**Na tela:** clique em **Limpar filtros**. Mostre os desfechos por ação, alterne de **Notas** para **Cenários** e mostre a lista dos temas nas notas 1 e 2.

> Voltando ao total, reduzir a diária teve a maior proporção de melhora observada no RevPAR da semana seguinte: 81 de 189 decisões, ou 42,9 por cento. Aumentar teve 243 melhoras em 634 decisões e manter teve 233 em 619. Os volumes são diferentes e eventos ou sazonalidade podem influenciar o resultado. Esse percentual indica onde vale aprofundar a análise. Nas avaliações de uma ou duas estrelas, cobrança e limpeza somam 1.644 registros. No relatório, também comparamos a nota semanal ao RevPAR. A associação passa de 0,220 no conjunto para praticamente zero quando comparamos semanas dentro de cada hotel. Isso ajuda a evitar que diferenças fixas entre hotéis sejam interpretadas como efeito das notas sobre a receita.

## Diário de Campo e encerramento · 2:45 a 3:40

**Na tela:** use o slide 3 e mostre o [Diário de Campo](diario_de_campo.md).

> Um ponto do Diário de Campo foi revisar o painel pelo plano do projeto. O protótipo começou com um exemplo genérico. A revisão recuperou o tema de Port Alder e trouxe a base do curso para o painel. Um aprendizado foi guardar os denominadores. Quando escolho um hotel ou um ano, o painel soma a receita de hospedagem e os quartos vendidos do recorte para recalcular o ADR. As mesmas somas foram conferidas no SQLite e nos arquivos originais. Eu encerraria propondo três investigações para a diretoria: olhar os hotéis com RGI persistentemente baixo, comparar ações de preço em contextos semelhantes e começar a revisão das queixas por cobrança e limpeza.

Depois de mostrar o painel, deixe o tempo restante para perguntas da turma.

**Duração prevista:** 3 min 40 s, incluindo as trocas entre slides e o painel.
