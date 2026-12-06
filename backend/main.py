from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from calculo import calcular

app = FastAPI(title="Rótulo Livre API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Ingrediente(BaseModel):
    nome: str
    quantidade: float = Field(gt=0)
    unidade: str = "g"


class Receita(BaseModel):
    nome: str
    rendimento_g: float = Field(gt=0)
    porcao_g: float = Field(gt=0)
    ingredientes: list[Ingrediente] = Field(min_length=1)


@app.post("/api/analisar")
def analisar(receita: Receita):
    return calcular(
        receita.nome,
        receita.rendimento_g,
        receita.porcao_g,
        [i.model_dump() for i in receita.ingredientes],
    )