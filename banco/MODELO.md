# Modelo relacional de Port Alder

![Diagrama das sete entidades](er.png)

Cada linha de origem representa a granularidade indicada no diagrama. Uma avaliação aponta para um cenário, um tipo de quarto do mesmo hotel, a noite da estadia e sua semana. A data de publicação é um atributo da avaliação. Uma decisão aponta para duas semanas do mesmo hotel: a semana em que foi tomada e a seguinte. Em cada papel, uma semana participa de até uma decisão. A última semana observada não tem decisão de origem, pois falta uma semana seguinte na base.

## Normalização

- O cadastro `hotels` é a fonte de nome, tier e comp-set. As tabelas de fatos usam a chave do hotel, alcançada diretamente ou pelo par hotel–semana. Retirar cópias dos atributos evita que o mesmo hotel tenha valores divergentes. Tier e comp-set continuam atributos distintos, pois um descreve o posicionamento do hotel e o outro identifica o grupo de comparação.
- `room_types` tem o identificador da fonte como PK. `(hotel_id, room_type)` também identifica o tipo e permite resolver a referência de uma avaliação sem confundir tipos com nomes iguais em hotéis diferentes.
- Calendário civil e semana de uma noite podem ser derivados da data. Preservamos os números de referência da fonte, como ADR e RevPAR publicados, índices do comp-set e métricas semanais de revisão. Isso preserva os arredondamentos e os valores observados para auditoria. As consultas recalculam indicadores agregados pelos componentes.
- A lista de comodidades fica como JSON no cadastro para manter as sete entidades da entrega. Consultas por comodidade podem usar `json_each`. A exploração anterior mostra a transformação para o formato longo.
- Receita diária e semanal são fatos com granularidades distintas. Para cruzar finanças e avaliações, agregue avaliações por hotel–semana antes da junção. Para ranking por ano civil, use os fatos diários.

O desenho editável está em `er.dot`. Com Graphviz, regenere a imagem com `dot -Tpng banco/er.dot -o banco/er.png` a partir da raiz.
