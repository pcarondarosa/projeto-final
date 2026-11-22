# Inteligência de receita para os hotéis de Port Alder

Projeto final de Ciência de Dados da LabEduc. Autoria no GitHub: [@pcarondarosa](https://github.com/pcarondarosa).

O projeto analisa 14 hotéis sintéticos de Port Alder entre 2027 e 2028. Investiga como eles se comparam aos concorrentes diretos, o desempenho observado após decisões de preço e como as avaliações se relacionam com o resultado financeiro.

## Entrega

- [Relatório executivo](relatorio_executivo.pdf) com os resultados e as limitações para a diretoria.
- [Dashboard](dashboard/index.html) com filtros de hotel, segmento e ano. Baixe ou clone o repositório e abra o arquivo no navegador. O [guia do painel](dashboard/README.md) descreve a exportação local. [Wireframe e decisões da diretoria](dashboard/WIREFRAME.md).
- [Diário de Campo](diario_de_campo.md) e [roteiro da apresentação](apresentacao.md).
- [Plano do projeto](PLANO.md) e [guia da base sintética e licença](dados/README.md).

## Análises e reprodução

Os sete arquivos JSONL originais estão em `dados/`. A exploração e a estatística usam Python e Pandas no Jupyter. O banco usa SQLite, os gráficos usam Matplotlib, Seaborn e Plotly, e o painel usa HTML, CSS, JavaScript e Chart.js.

1. [Exploração e preparação](notebooks/01_exploracao.ipynb). Para usar os JSONL deste repositório, defina a variável `PORT_ALDER_DADOS` antes de abrir o Jupyter. Veja o comando para PowerShell no [guia da base](dados/README.md).
2. [Análise estatística](notebooks/02_estatistica.ipynb). Rode as células com Pandas. O notebook busca a pasta `dados/` do repositório por padrão.
3. [Modelagem e consultas SQL](notebooks/03_banco_de_dados.ipynb). O [SQLite](banco/port_alder.sqlite) acompanha o repositório. Veja o [diagrama ER](banco/er.png), a [justificativa do modelo](banco/MODELO.md) e as [instruções para reconstruir o banco](banco/README.md).
4. [Visualizações em Python](notebooks/04_visualizacao.ipynb). Em um ambiente Jupyter com Python 3.12, instale as [dependências](notebooks/requirements-visualizacao.txt) com `python -m pip install -r notebooks/requirements-visualizacao.txt`. As figuras estáticas acompanham o notebook, e as duas figuras Plotly são interativas numa sessão Jupyter compatível.
5. [Validação do dashboard](notebooks/05_validacao_painel.ipynb). Execute com os JSONL e o SQLite disponíveis para comparar o resumo e os indicadores. Gere o arquivo local novamente com `python dashboard/exportar.py dados`.
