const API_URL = "http://localhost:8000";

export type Ingrediente = { nome: string; quantidade: number; unidade: string };

type Nutrientes = Record<
  "calorias" | "carboidratos" | "proteinas" | "gorduras" | "fibras" | "sodio",
  number
>;

export type Resultado = {
  nome: string;
  rendimento_g: number;
  porcao_g: number;
  por_porcao: Nutrientes;
  por_100g: Nutrientes;
  vd_por_porcao: Nutrientes;
  alergenicos: string[];
  avisos: string[];
};

export async function analisarReceita(dados: {
  nome: string;
  rendimento_g: number;
  porcao_g: number;
  ingredientes: Ingrediente[];
}): Promise<Resultado> {
  const resp = await fetch(`${API_URL}/api/analisar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
  if (!resp.ok) throw new Error("Falha ao analisar a receita");
  return resp.json();
}