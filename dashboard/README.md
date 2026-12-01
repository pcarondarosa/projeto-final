# Painel de Port Alder

Abra `index.html` no navegador. O painel já contém o resumo local em `dados.js` e o Chart.js 4.4.9 em `vendor/`, com licença MIT.

Os filtros de hotel, segmento e ano atualizam seis indicadores, quatro gráficos e a tabela. A tabela começa consolidada por hotel e pode detalhar por mês. **Menor RGI** mostra primeiro os registros mais abaixo da referência dos pares. **Limpar filtros** restaura os três filtros de recorte.

## Base e reprodução

Use os sete JSONL incluídos na [pasta de dados](../dados/README.md), copiados do repositório [labeduc/trabalho-final](https://github.com/labeduc/trabalho-final). A fonte é *Nice Rooms: Hotel Revenue, MARS and Review Intelligence* (2026), painel sintético v1.0.0, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Do diretório raiz, execute:

```sh
python dashboard/exportar.py dados
```

O arquivo gerado tem 563.851 bytes em UTF-8. A exportação verifica chaves e referências e preserva a granularidade dos fatos.

- **Desempenho.** Uma linha por hotel e mês da noite, a partir de `daily_market`. `available` e `sold` são diárias disponíveis e vendidas. `room_cents` é a receita de hospedagem e `revenue_cents` soma hospedagem e receitas adicionais, em centavos de USD. `peer_cents` soma o RevPAR diário dos pares vezes a oferta do hotel. `peer_adr_cents_weighted` soma o ADR diário dos pares vezes as diárias vendidas do hotel. `peer_sold_units` soma a ocupação diária dos pares vezes a oferta do hotel, com escala fixa de 10.000.
- **Decisões.** Uma linha por hotel, mês do início da semana e ação. `count` conta decisões. `better`, `stable` e `worse` correspondem aos rótulos originais `better`, `in line` e `worse`. A proporção usa o total da própria ação. Uma decisão de dezembro com resultado observado em janeiro pertence ao mês da decisão.
- **Avaliações.** Uma linha por hotel, mês da publicação, nota e cenário, com a frequência em `count`. A nota média usa a frequência de cada nota. A proporção de notas baixas divide as notas 1–2 por todas as avaliações do recorte. O gráfico alterna entre notas e cenários e a lista destaca os temas entre as notas mais baixas.

O painel soma numeradores e denominadores antes de dividir. A ocupação é vendidos/disponíveis. ADR e RevPAR dividem a receita de hospedagem pelos vendidos e disponíveis, respectivamente. O RGI compara RevPAR, o ARI compara ADR e o MPI compara ocupação. Os três índices dividem a métrica do hotel pela dos seus pares e multiplicam por 100. As ponderações do mapa ARI × MPI seguem o [notebook de visualização](../notebooks/04_visualizacao.ipynb). A cobertura observada vai de 4 de janeiro de 2027 a 31 de dezembro de 2028.

## Validação

O [notebook de reconciliação](../notebooks/05_validacao_painel.ipynb) compara 336 agregados de desempenho, 482 de decisões e 5.766 de avaliações com o SQLite. Confere os seis indicadores com os JSONL no total, por ano, por segmento e no recorte combinado de hotel, segmento e ano. Uma combinação de hotel e segmento incompatíveis confirma o estado vazio.

Para verificar a interface, siga os [valores e recortes de teste](../README.md#abrir-o-painel-localmente). No detalhamento por mês, a ordenação por menor RGI deve mostrar The Foxglove de novembro de 2027 em primeiro no total. Os filtros e a área rolável da tabela recebem foco pelo teclado.

[Wireframe e decisões da diretoria](WIREFRAME.md)
