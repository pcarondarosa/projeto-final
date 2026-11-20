# Painel de Port Alder

Abra `index.html` no navegador. Os gráficos usam Chart.js 4.4.9, distribuído em `vendor/` com licença MIT. A página lê o resumo em `dados.js` localmente.

Os filtros de hotel, segmento e ano atualizam os quatro indicadores, os três gráficos e os registros. Na tabela, **Menor RGI** traz primeiro os registros mais abaixo da referência de mercado do próprio hotel.

## Base e reprodução

Use os JSONL da [pasta `dados`](../dados/README.md), copiados do repositório [labeduc/trabalho-final](https://github.com/labeduc/trabalho-final). A fonte é *Nice Rooms: Hotel Revenue, MARS and Review Intelligence* (2026), painel sintético v1.0.0, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Do diretório raiz, execute:

```sh
python dashboard/exportar.py dados
```

O arquivo gerado tem 532.864 bytes. A exportação verifica chaves e referências sem juntar fatos que tenham diferentes granularidades.

- **Desempenho.** Uma linha por hotel e mês civil da noite, a partir de `daily_market`. `available` e `sold` são diárias disponíveis e vendidas. `room_cents` é a receita de hospedagem e `revenue_cents` soma hospedagem e receita adicional, ambas em centavos de USD. `peer_cents` soma o RevPAR diário dos concorrentes multiplicado pelas diárias disponíveis do hotel, para que as duas séries tenham os mesmos pesos. O RGI divide o RevPAR do hotel pelo RevPAR dos pares e multiplica por 100.
- **Decisões.** Uma linha por hotel, mês do começo da semana da decisão e ação. `count` conta decisões e `better` preserva o resultado observado original. Uma decisão de dezembro com desfecho em janeiro pertence à semana da decisão. A proporção usa o total da própria ação e fica indisponível quando não houve decisões.
- **Avaliações.** Uma linha por hotel, mês de publicação (`review_date`), nota e cenário, com a frequência em `count`. Os identificadores apontam para os metadados em `hotels` e `scenarios`.

O painel soma numeradores e denominadores sob os filtros. Ocupação usa vendidos/disponíveis, ADR usa receita de hospedagem/vendidos e RevPAR usa receita de hospedagem/disponíveis. A série temporal e o RGI usam o RevPAR dos concorrentes fornecido pela base. O intervalo observado começa em 4 de janeiro de 2027 e termina em 31 de dezembro de 2028.

## Validação

O [notebook de reconciliação](../notebooks/05_validacao_painel.ipynb) compara o arquivo local com o SQLite da etapa 03, chave a chave: 336 agregados de desempenho, 482 de decisões e 5.766 de avaliações. Confere os quatro KPIs com os JSONL no total, por ano, por segmento e num recorte combinado de hotel, segmento e ano. Uma combinação incompatível confirma a seleção vazia.

Para verificar a interface, basta abrir a página pelo arquivo local. A ordenação por RGI deve colocar The Foxglove de novembro de 2027 em primeiro no total. Ao selecionar Alder & Quay Hotel, upscale e 2027, a tabela mostra 12 registros. Trocar o segmento para economy deixa o recorte sem resultado. Os filtros e a área rolável da tabela são acessíveis pelo teclado.

[Wireframe e decisões da diretoria](WIREFRAME.md)
