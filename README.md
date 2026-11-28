# Construmendes Engenharia – site

Site estático (HTML, CSS e JS num único `index.html`, sem dependências), publicado com GitHub Pages.

## Atualizar o CUB/PR do simulador
Todo mês o Sinduscon-PR publica a tabela nova em sindusconpr.com.br. No `index.html`, procure `const CUB = {` e troque `mes` e os valores de R-1, CSL-8 e GI.

## Trocar fotos da galeria
Coloque a foto em `img/` em dois tamanhos (`nome.jpg` até 1600 px e `nome-sm.jpg` até 800 px) e acrescente uma linha na lista `const OBRAS = [`.
