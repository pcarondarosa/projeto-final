# Banco SQLite de Port Alder

O arquivo `port_alder.sqlite` contém sete tabelas e 25.234 registros da base sintética *Nice Rooms* v1.0.0. Veja o [modelo e o diagrama](MODELO.md), a [origem e a licença dos dados](../dados/README.md) e o [notebook com as consultas e interpretações](../notebooks/03_banco_de_dados.ipynb).

## Reconstrução

Use Python 3.11 ou superior com SQLite 3.38 ou superior e suporte a JSON. A carga usa a biblioteca padrão. A partir da raiz do repositório, com os sete JSONL em `dados/`, execute:

```sh
python banco/carregar.py dados
```

Se estiver trabalhando com a cópia do curso fora do repositório, passe `../trabalho-final/dados` ou o caminho absoluto da pasta como argumento. Use `--saida caminho/arquivo.sqlite` para gravar em outro local.

A carga aplica [esquema.sql](esquema.sql), valida as colunas esperadas e verifica as contagens, chaves estrangeiras e integridade física. Também reconcilia receita e noites por semana, contagem semanal de avaliações e RevPAR da semana seguinte. O arquivo de saída é substituído após a validação. Uma carga interrompida ou rejeitada preserva a versão anterior.

## Consultas

Abra o notebook no Jupyter a partir da raiz ou de `notebooks/`. Ele consulta o SQLite em modo somente leitura com `sqlite3` e exibe resultados com Pandas. Se o banco estiver em outro caminho, defina `PORT_ALDER_SQLITE`. Em sessões de edição SQLite, habilite `PRAGMA foreign_keys = ON` em cada conexão.

Datas usam ISO `AAAA-MM-DD`. A semana começa na segunda-feira. O calendário de estações segue o dicionário do dataset, com inverno de dezembro a fevereiro, primavera de março a maio, verão de junho a agosto e outono de setembro a novembro. Os valores monetários estão em USD. A coluna de receita anual da consulta soma hospedagem e receitas adicionais de cada noite civil.
