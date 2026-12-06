# Rótulo Livre

Aplicativo web acessível que gera a **tabela nutricional** e a **lista de alergênicos** de uma receita.
A pessoa informa o nome do produto, o rendimento, o tamanho da porção e os ingredientes com as quantidades.
Projeto acadêmico da UFABC, com protótipo feito no Figma.

## Estrutura do repositório

| Pasta / arquivo | Conteúdo |
|---|---|
| `src/`, `index.html`, `package.json`... (raiz) | Front end: React + Vite + Tailwind CSS v4 |
| `backend/` | API em Python (FastAPI) que calcula a tabela nutricional |
| `backend/alimentos.json` | Base de alimentos gerada a partir da TACO |

## Requisitos

- Node.js 18 ou superior (versão LTS)
- Python 3.10 ou superior

## Como executar

O front e o back end precisam estar rodando **ao mesmo tempo**, cada um em um terminal.

**1. Back end** (porta 8000)

```
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

A documentação interativa da API fica em http://localhost:8000/docs.

**2. Front end** (porta 5173), em outro terminal, na raiz do projeto

```
npm install
npm run dev
```

Abra http://localhost:5173 no navegador.
No PowerShell do Windows, se aparecer erro de "execução de scripts desabilitada", use `npm.cmd` no lugar de `npm`.

## Como funciona

1. **Produto:** nome, rendimento total (g) e tamanho da porção (g).
2. **Ingredientes:** nome, quantidade e unidade (g, kg, ml, L ou un.).
3. **Resultado:** tabela nutricional por porção com %VD e lista de alergênicos.

O front envia a receita para `POST /api/analisar`. O back end procura cada ingrediente na base TACO, soma os nutrientes,
ajusta pelo rendimento e pela porção e devolve os valores, os alergênicos e eventuais avisos.

Exemplo de requisição:

```json
{
  "nome": "Bolo de cenoura",
  "rendimento_g": 850,
  "porcao_g": 60,
  "ingredientes": [
    {"nome": "cenoura", "quantidade": 200, "unidade": "g"},
    {"nome": "ovo", "quantidade": 3, "unidade": "un."},
    {"nome": "farinha de trigo", "quantidade": 300, "unidade": "g"}
  ]
}
```

## Fontes dos dados

- **Composição dos alimentos:** Tabela Brasileira de Composição de Alimentos (TACO), 4ª edição ampliada e revisada, NEPA/Unicamp (2011).
- **Valores diários de referência (%VD):** Instrução Normativa nº 75/2020 da ANVISA.
- **Alergênicos de declaração obrigatória:** lista da RDC nº 26/2015 da ANVISA.

## Limitações

- Ingredientes que não existem na TACO geram um aviso, e a tabela pode ficar incompleta.
- A TACO 4ª edição não traz análise do leite integral; o projeto usa valores aproximados para ele e avisa na tela.
- Os alergênicos são identificados por regras a partir do nome do alimento. Produtos industrializados podem conter outros alergênicos.
- Para ml e L, considera-se 1 ml = 1 g.
- A tabela mostra 6 nutrientes. A IN 75/2020 também exige açúcares totais e adicionados, gorduras saturadas e gorduras trans.
- Os valores são uma estimativa para fins acadêmicos. Consulte um nutricionista antes do uso comercial.

## Acessibilidade

- Audiodescrição da tela por síntese de voz e descrição sonora das imagens
- Tamanho de letra ampliado (150% e 200%)
- Alto contraste e tema escuro
- Adaptações para daltonismo (protanopia, deuteranopia e tritanopia)
- Espaçamento de texto ampliado e opção de textos em maiúsculas
- Link para pular ao conteúdo principal, campos com validação anunciada por leitor de tela e tabela com cabeçalhos associados
- Atendimento em Libras (tradução em vídeo prevista para uma próxima etapa)