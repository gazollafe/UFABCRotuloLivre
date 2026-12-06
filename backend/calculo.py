"""Cálculo da tabela nutricional a partir da TACO (4ª edição, NEPA/Unicamp)."""
import json
import re
import unicodedata
from pathlib import Path

CAMPOS = ["calorias", "carboidratos", "proteinas", "gorduras", "fibras", "sodio"]
OBRIGATORIOS = ["calorias", "carboidratos", "proteinas", "gorduras"]
UNIDADES_EM_GRAMAS = {"g": 1, "kg": 1000, "ml": 1, "l": 1000}  # ml e L: considera 1 ml = 1 g
UNIDADES_CONTAVEIS = {"un", "un.", "unidade", "unidades"}

# Valores diários de referência (%VD): IN 75/2020 da ANVISA, Anexo II
VALORES_DIARIOS = {
    "calorias": 2000,
    "carboidratos": 300,
    "proteinas": 50,
    "gorduras": 65,
    "fibras": 25,
    "sodio": 2000,
}

# Quando o ingrediente é genérico (ex.: "açúcar"), usamos esta versão da TACO.
PREFERIDOS = {
    "acucar": "Açúcar refinado",
    "oleo": "Óleo de soja",
    "leite": "Leite de vaca integral",
    "ovo": "Ovo de galinha inteiro cru",
    "manteiga": "Manteiga com sal",
    "sal": "Sal grosso",
    "banana": "Banana prata crua",
    "farinha": "Farinha de trigo",
    "trigo": "Farinha de trigo",
    "aveia": "Aveia flocos crua",
    "cenoura": "Cenoura crua",
    "tomate": "Tomate com semente cru",
    "cebola": "Cebola crua",
    "batata": "Batata inglesa crua",
    "arroz": "Arroz tipo 1 cozido",
    "feijao": "Feijão carioca cozido",
    "frango": "Frango peito sem pele cozido",
}

IGNORAR = {"de", "da", "do", "das", "dos", "e", "com", "em", "a", "o", "para", "ao"}


def normalizar(texto: str) -> str:
    texto = unicodedata.normalize("NFD", texto)
    texto = "".join(c for c in texto if unicodedata.category(c) != "Mn")
    return texto.lower().strip()


def _singular(palavra: str) -> str:
    return palavra[:-1] if len(palavra) > 3 and palavra.endswith("s") else palavra


def tokens(texto: str) -> set:
    palavras = re.findall(r"[a-z0-9]+", normalizar(texto))
    return {_singular(p) for p in palavras if p not in IGNORAR}


with open(Path(__file__).parent / "alimentos.json", encoding="utf-8") as f:
    ALIMENTOS = json.load(f)

for _a in ALIMENTOS:
    _a["_tokens"] = tokens(_a["nome"])
    _a["_primeiro"] = _singular(normalizar(_a["nome"].split()[0]))
POR_NOME = {normalizar(a["nome"]): a for a in ALIMENTOS}


def buscar_alimento(nome: str):
    """Acha o alimento da TACO que melhor corresponde ao que a pessoa digitou."""
    q = tokens(nome)
    if not q:
        return None
    preferido = PREFERIDOS.get(" ".join(sorted(q)))
    if preferido and normalizar(preferido) in POR_NOME:
        return POR_NOME[normalizar(preferido)]
    candidatos = [a for a in ALIMENTOS if q <= a["_tokens"]]
    if not candidatos:
        return None
    candidatos.sort(key=lambda a: (
        0 if a["_primeiro"] in q else 1,                        # nome começa pelo que foi digitado
        0 if a["_tokens"] & {"cru", "crua"} else 1,             # prefere o alimento cru
        len(a["_tokens"] - q),                                  # menos palavras sobrando
        a["numero_taco"] or 0,
    ))
    return candidatos[0]


def converter_para_gramas(quantidade: float, unidade: str, alimento: dict):
    u = normalizar(unidade)
    if u in UNIDADES_EM_GRAMAS:
        return quantidade * UNIDADES_EM_GRAMAS[u]
    if u in UNIDADES_CONTAVEIS and alimento.get("g_por_unidade"):
        return quantidade * alimento["g_por_unidade"]
    return None


def calcular(nome: str, rendimento_g: float, porcao_g: float, ingredientes: list) -> dict:
    total = {c: 0.0 for c in CAMPOS}
    alergenicos, avisos, correspondencias = set(), [], []

    for ing in ingredientes:
        alimento = buscar_alimento(ing["nome"])
        if alimento is None:
            avisos.append(f'"{ing["nome"]}" não foi encontrado na TACO. Tente um nome mais simples (ex.: "farinha de trigo").')
            continue
        correspondencias.append({"informado": ing["nome"], "usado": alimento["descricao_taco"]})
        alergenicos.update(alimento["alergenicos"])  # alergênico conta mesmo sem dados nutricionais

        gramas = converter_para_gramas(ing["quantidade"], ing["unidade"], alimento)
        if gramas is None:
            avisos.append(f'Unidade "{ing["unidade"]}" não suportada para "{ing["nome"]}". Informe em gramas (g).')
            continue
        if any(alimento["por_100g"][c] is None for c in OBRIGATORIOS):
            avisos.append(f'A TACO não traz valores nutricionais para "{alimento["descricao_taco"]}"; ele ficou fora do cálculo.')
            continue
        if alimento.get("aproximado"):
            avisos.append(f'Os valores de "{alimento["descricao_taco"]}" são aproximados (a TACO 4ª ed. não traz análise para ele).')
        for c in CAMPOS:
            total[c] += (alimento["por_100g"][c] or 0.0) * gramas / 100  # sódio/fibra em branco = 0

    if avisos:
        avisos.append("Atenção: os valores e a lista de alergênicos podem estar incompletos.")

    por_porcao = {c: total[c] * porcao_g / rendimento_g for c in CAMPOS}
    por_100g = {c: total[c] * 100 / rendimento_g for c in CAMPOS}
    return {
        "nome": nome,
        "rendimento_g": rendimento_g,
        "porcao_g": porcao_g,
        "por_porcao": {c: round(v, 1) for c, v in por_porcao.items()},
        "por_100g": {c: round(v, 1) for c, v in por_100g.items()},
        "vd_por_porcao": {c: round(por_porcao[c] / VALORES_DIARIOS[c] * 100) for c in CAMPOS},
        "alergenicos": sorted(alergenicos),
        "correspondencias": correspondencias,
        "avisos": avisos,
    }