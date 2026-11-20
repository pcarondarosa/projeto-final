# Dados de Port Alder

A pasta contém os sete JSONL, copiados byte a byte da pasta `dados/` do [repositório labeduc/trabalho-final](https://github.com/labeduc/trabalho-final/tree/main/dados). O [dicionário da base](https://github.com/labeduc/trabalho-final/blob/main/dados/README.md) documenta os campos e a simulação.

Para reproduzir a exploração com os arquivos deste repositório, defina a variável de ambiente `PORT_ALDER_DADOS` com o caminho absoluto da pasta `dados/` antes de iniciar o Jupyter. No PowerShell, a partir da raiz, use `$env:PORT_ALDER_DADOS = (Resolve-Path dados).Path`. Se `trabalho-final` estiver ao lado de `projeto-final`, o notebook também encontra essa cópia sem a variável. Abra [01_exploracao.ipynb](../notebooks/01_exploracao.ipynb) e execute todas as células a partir da raiz do projeto ou da pasta `notebooks`. A execução registrada usou Python 3.12.14 e Pandas 3.0.1.

## Atribuição

*Nice Rooms: Hotel Revenue, MARS and Review Intelligence* (2026), painel sintético v1.0.0, [fonte original](https://www.kaggle.com/datasets/crissymoon/nice-rooms-hotel-revenue-rate-intelligence), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). A versão foi gerada em 24/10/2026 com semente 20271014. Os hotéis, hóspedes e métricas foram simulados.

## Cópia usada na validação

| Arquivo | SHA-256 |
| --- | --- |
| `daily_market.jsonl` | `5ef70d1a2ab187a7dada0b0c4f9f9fa879990b5141529a979eb101d4ea66f10e` |
| `hotels.jsonl` | `15516da2afd6097caedbf309293c25cb5118f74d39cf6bd410bd51d970356a9f` |
| `rate_decisions.jsonl` | `964820e490031082cf0ff578220c9f0cd26a4e9862c1b87154080a8bc9ef8bd9` |
| `review_scenarios.jsonl` | `a9bda192c510e32eeb39d9d27c54e10a86c4656302cedb07c20b3941cb6f4308` |
| `reviews.jsonl` | `fdf3b19c830f32c909e16b5241873fb731ae26c88fc506d3703b92fbd19ea4ad` |
| `room_types.jsonl` | `7a0d97dbc3faf876ea465381d6af70102b2b566fdc0521016f565497b2426f13` |
| `weekly_performance.jsonl` | `28b4b00ca616dfd1a799e0756faecfaf49b2e5ec142031da185426fedca472d7` |
