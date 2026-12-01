# Inteligência de receita para os hotéis de Port Alder

Projeto final de Ciência de Dados da LabEduc. Autoria no GitHub: [@pcarondarosa](https://github.com/pcarondarosa).

O projeto analisa 14 hotéis sintéticos de Port Alder em 2027 e 2028. Investiga como eles se comparam aos concorrentes diretos, o que foi observado após decisões de preço e como as avaliações se relacionam com o resultado financeiro.

## Abrir o painel localmente

1. Extraia o ZIP da entrega ou use **Code → Download ZIP** no GitHub se tiver acesso ao repositório. Se preferir Git, use `git clone https://github.com/pcarondarosa/projeto-final.git` com uma conta que tenha acesso. A pasta raiz é a que contém este README e as pastas `dados`, `banco` e `dashboard`.
2. Abra [dashboard/index.html](dashboard/index.html) no navegador. Mantenha os arquivos da pasta juntos. O resumo e o Chart.js já acompanham a entrega. O painel funciona offline, sem Python nem servidor.
3. Com os filtros limpos, confira os 14 hotéis na tabela, receita de **US$ 236.002.361,98**, ocupação **70,7%**, ADR **US$ 223,79**, RevPAR **US$ 158,25**, RGI **101,48** e nota média **3,31/5**. As notas 1–2 representam **29,2%** das avaliações. Para conferir um filtro, selecione **Alder & Quay Hotel**, **upscale** e **2027**. A tabela mostra um hotel, ou 12 registros ao mudar o detalhamento para **Por hotel e mês**.

## Reproduzir com os dados da entrega

Os sete JSONL v1.0.0 estão em `dados/`. No PowerShell, abra um terminal na raiz e execute `Get-ChildItem dados/*.jsonl | Get-FileHash -Algorithm SHA256`. No Linux, use `sha256sum dados/*.jsonl`. No macOS, use `shasum -a 256 dados/*.jsonl`. Compare os sete resultados com o [guia da base](dados/README.md), que registra os hashes e a licença.

Instale o Python 3.12 e execute os comandos abaixo na raiz. A instalação das dependências requer internet na primeira vez.

**Windows (PowerShell)**

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe banco/carregar.py dados
.\.venv\Scripts\python.exe dashboard/exportar.py dados
.\.venv\Scripts\python.exe -m jupyterlab
```

**macOS ou Linux**

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python banco/carregar.py dados
.venv/bin/python dashboard/exportar.py dados
.venv/bin/python -m jupyterlab
```

A carga recria `banco/port_alder.sqlite` e a exportação atualiza `dashboard/dados.js`. Os dois arquivos já vêm prontos para conferir a entrega. No JupyterLab, abra os notebooks pelo painel lateral, selecione o kernel **Python 3 (ipykernel)** e use **Kernel → Restart Kernel and Run All Cells**. Os notebooks encontram os dados da entrega em `dados/` por padrão. Depois da exportação, recarregue a página no navegador.

1. [Exploração e preparação](notebooks/01_exploracao.ipynb). Confere as sete tabelas, tipos, chaves e ausências.
2. [Estatística](notebooks/02_estatistica.ipynb). Traz médias, medianas, desvios padrão, correlações e extrapolação.
3. [Modelagem e consultas SQL](notebooks/03_banco_de_dados.ipynb). Veja também o [diagrama ER](banco/er.png), a [justificativa do modelo](banco/MODELO.md) e o [guia do SQLite](banco/README.md).
4. [Visualizações em Python](notebooks/04_visualizacao.ipynb). As figuras estáticas estão salvas. Use o JupyterLab para explorar as duas figuras interativas em Plotly.
5. [Validação do painel](notebooks/05_validacao_painel.ipynb). Reconciliam-se os agregados com SQLite e os indicadores com os JSONL.

### Bônus de banco documental

Instale o Mongita no mesmo ambiente. No PowerShell, execute `.\.venv\Scripts\python.exe -m pip install mongita==1.2.0`. No macOS ou Linux, execute `.venv/bin/python -m pip install mongita==1.2.0`. Rode [06_bonus_mongita.ipynb](notebooks/06_bonus_mongita.ipynb) no JupyterLab. Ele grava em `banco/mongita/`, reabre o banco e confere **12.077 avaliações**, **3.526 notas 1–2** e **8.308 avaliações com resposta**. Uma segunda execução encontra as mesmas avaliações e insere zero documentos.

## Materiais da entrega

- [Relatório executivo](relatorio_executivo.pdf) e [Diário de Campo](diario_de_campo.md).
- [Roteiro de apresentação](apresentacao.md), [slides editáveis em PowerPoint](apresentacao.pptx) e [slides em PDF](apresentacao.pdf).
- [Plano do projeto](PLANO.md), [guia do painel](dashboard/README.md), [wireframe](dashboard/WIREFRAME.md) e [requisitos do painel](dashboard/REQUISITOS.md).
