import { useEffect, useMemo, useRef, useState } from "react";
import { analisarReceita, type Resultado } from "./api";

type Page = "home" | "recipes" | "recipe-detail" | "labels" | "label-detail" | "settings" | "wizard";
type Ingredient = { id: number; name: string; quantity: string; unit: string };
type ColorVisionMode = "standard" | "protanopia" | "deuteranopia" | "tritanopia";
type Settings = {
  ownerName: string;
  businessName: string;
  email: string;
  defaultUnit: string;
  defaultPortion: string;
  allergenAlerts: boolean;
  autosave: boolean;
};

const iconPaths = {
  home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
  recipe: <><path d="M7 3h10a2 2 0 0 1 2 2v16H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" /><path d="M8 3v14H6a2 2 0 0 0-2 2M11 8h4M11 12h4" /></>,
  label: <><path d="M20 13 13 20 4 11V4h7l9 9Z" /><circle cx="8.5" cy="8.5" r="1" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.6 2.6 0 1 1 3.3 2.5c-.8.3-.8 1-.8 1.5M12 17h.01" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>,
  back: <><path d="M19 12H5M10 7l-5 5 5 5" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  trash: <><path d="M5 7h14M9 7V4h6v3M8 7l1 13h6l1-13M11 11v5M14 11v5" /></>,
  print: <><path d="M7 9V4h10v5M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M7 14h10v7H7z" /></>,
  leaf: <><path d="M5 20C4 11 8 5 20 4c0 11-6 16-15 16Z" /><path d="M6 19c3-5 7-8 12-11" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  eye: <><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" /></>,
  eyeOff: <><path d="m3 3 18 18M10.6 6.2A10.5 10.5 0 0 1 12 6c6 0 9.5 6 9.5 6a15 15 0 0 1-2.1 2.8M6.1 6.1C3.8 7.7 2.5 12 2.5 12s3.5 6 9.5 6a9 9 0 0 0 3.2-.6M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  audio: <><path d="M11 5 6 9H3v6h3l5 4V5Z" /><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" /></>,
  hand: <><path d="M7 11V6a1.5 1.5 0 0 1 3 0v4M10 9V4.5a1.5 1.5 0 0 1 3 0V10M13 9V5.5a1.5 1.5 0 0 1 3 0V11M16 10V8a1.5 1.5 0 0 1 3 0v5c0 5-3 8-7 8-3.5 0-5.2-2.1-7.5-5.1L3 14a1.6 1.6 0 0 1 2.4-2.1L7 13.3" /></>,
  accessibility: <><circle cx="12" cy="4" r="2" /><path d="M4 8h16M12 6v6M8 21l4-9 4 9M7 14l5-2 5 2" /></>,
  moon: <path d="M20.5 14.2A8 8 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" /></>,
};

function Icon({ name, size = 20 }: { name: keyof typeof iconPaths; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[name]}</svg>;
}

function RequiredMark() {
  return <><span className="required-marker" aria-hidden="true">*</span><span className="sr-only"> (obrigatório)</span></>;
}

function RequiredLegend() {
  return <p className="required-legend"><span className="required-marker" aria-hidden="true">*</span> indica um campo obrigatório.</p>;
}

const emptyIngredient = (): Ingredient => ({ id: Date.now() + Math.random(), name: "", quantity: "", unit: "g" });
const exampleRecipeImage = "https://images.unsplash.com/photo-1596241913027-34358037e159?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob21lbWFkZSUyMGJhbmFuYSUyMG9hdCUyMGNha2UlMjBsb2FmJTIwc2xpY2VkJTIwZm9vZHxlbnwxfHx8fDE3OTM2MzU3MDV8MA&ixlib=rb-4.1.0&q=80&w=1080";
const recipeImageDescription = "Fotografia de um bolo caseiro de banana, dourado e fatiado, sobre uma tábua de madeira. A massa é clara, macia e úmida, com pequenos pedaços de banana visíveis.";
const tableImageDescription = "Tabela nutricional em fundo branco, com borda preta e título em letras grandes. Porções por embalagem: cerca de 8. Porção de 60 gramas, equivalente a 1 fatia. Valores por porção e percentual do valor diário: valor energético, 168 quilocalorias, 8%; carboidratos, 27 gramas, 9%; proteínas, 4,8 gramas, 10%; gorduras totais, 5,4 gramas, 8%; fibra alimentar, 2,4 gramas, 10%; e sódio, 126 miligramas, 6%.";

function ExampleNutritionLabel() {
  return (
    <div className="nutrition-label example-nutrition">
      <table className="nutrition-table">
        <caption><strong>INFORMAÇÃO NUTRICIONAL</strong><span>Porções por embalagem: cerca de 8<br />Porção de 60 g (1 fatia)</span></caption>
        <thead><tr><th scope="col">Nutriente</th><th scope="col">Quantidade por porção</th><th scope="col">%VD*</th></tr></thead>
        <tbody>
          {[["Valor energético", "168 kcal", "8%"], ["Carboidratos", "27,0 g", "9%"], ["Proteínas", "4,8 g", "10%"], ["Gorduras totais", "5,4 g", "8%"], ["Fibra alimentar", "2,4 g", "10%"], ["Sódio", "126 mg", "6%"]].map((row) => <tr key={row[0]}><th scope="row">{row[0]}</th><td>{row[1]}</td><td>{row[2]}</td></tr>)}
        </tbody>
      </table>
      <small>*Percentual de valores diários fornecidos pela porção.</small>
    </div>
  );
}

const LINHAS_NUTRICIONAIS: [string, keyof Resultado["por_porcao"], string][] = [
  ["Valor energético", "calorias", "kcal"],
  ["Carboidratos", "carboidratos", "g"],
  ["Proteínas", "proteinas", "g"],
  ["Gorduras totais", "gorduras", "g"],
  ["Fibra alimentar", "fibras", "g"],
  ["Sódio", "sodio", "mg"],
];
const formatar = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginAttempted, setLoginAttempted] = useState(false);
  const [textSize, setTextSize] = useState<"normal" | "large" | "extra">("normal");
  const [colorVisionMode, setColorVisionMode] = useState<ColorVisionMode>("standard");
  const [enhancedGrayText, setEnhancedGrayText] = useState(false);
  const [increasedTextSpacing, setIncreasedTextSpacing] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [accessibilityOpen, setAccessibilityOpen] = useState(false);
  const [librasOpen, setLibrasOpen] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const speechSession = useRef(0);
  const speechUtterance = useRef<SpeechSynthesisUtterance | null>(null);
  const [page, setPage] = useState<Page>("home");
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [yieldAmount, setYieldAmount] = useState("");
  const [portion, setPortion] = useState("");
  const [ingredients, setIngredients] = useState<Ingredient[]>([emptyIngredient()]);
  const [highContrast, setHighContrast] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [generated, setGenerated] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [loading, setLoading] = useState(false);
  const [stepValidationAttempted, setStepValidationAttempted] = useState(false);
  const [settingsValidationAttempted, setSettingsValidationAttempted] = useState(false);
  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem("rotulo-livre-settings");
    return saved ? JSON.parse(saved) : {
      ownerName: "Marina Souza",
      businessName: "Delícias da Marina",
      email: "marina@exemplo.com",
      defaultUnit: "g",
      defaultPortion: "60",
      allergenAlerts: true,
      autosave: true,
    };
  });

  const validIngredients = ingredients.filter((item) => item.name.trim() && Number(item.quantity) > 0);
  const allergens = useMemo(() => {
    const text = validIngredients.map((item) => item.name.toLowerCase()).join(" ");
    const found: string[] = [];
    if (/farinha\s+(?:de\s+)?trigo|cevada|centeio/.test(text)) found.push("Glúten");
    if (/leite|manteiga|queijo|creme|iogurte/.test(text)) found.push("Leite e derivados");
    if (/ovo/.test(text)) found.push("Ovos");
    if (/amendoim/.test(text)) found.push("Amendoim");
    if (/soja/.test(text)) found.push("Soja");
    if (/castanha|noz|amêndoa/.test(text)) found.push("Castanhas");
    return found;
  }, [validIngredients]);

  useEffect(() => {
    if (!settings.autosave || page !== "wizard" || generated) return;
    const timeout = window.setTimeout(() => {
      localStorage.setItem("rotulo-livre-draft", JSON.stringify({ name, yieldAmount, portion, ingredients, step }));
    }, 500);
    return () => window.clearTimeout(timeout);
  }, [generated, ingredients, name, page, portion, settings.autosave, step, yieldAmount]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  };

  const focusFirstInvalidField = () => {
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    });
  };

  const startRecipe = () => {
    setName(""); setYieldAmount(""); setPortion(settings.defaultPortion); setIngredients([{ ...emptyIngredient(), unit: settings.defaultUnit }]);
    setStep(1); setGenerated(false); setStepValidationAttempted(false); setPage("wizard");
  };

  const saveDraft = () => {
    localStorage.setItem("rotulo-livre-draft", JSON.stringify({ name, yieldAmount, portion, ingredients, step }));
    notify("Rascunho salvo neste dispositivo.");
  };

  const saveSettings = (event: React.FormEvent) => {
    event.preventDefault();
    setSettingsValidationAttempted(true);
    if (!settings.ownerName.trim() || !settings.businessName.trim() || !settings.email.trim()) {
      notify("Preencha todos os campos obrigatórios.");
      focusFirstInvalidField();
      return;
    }
    localStorage.setItem("rotulo-livre-settings", JSON.stringify(settings));
    setSettingsValidationAttempted(false);
    notify("Configurações salvas com sucesso.");
  };

  const continueStep = async () => {
  if (step === 1 && (!name.trim() || Number(yieldAmount) <= 0 || Number(portion) <= 0)) {
    setStepValidationAttempted(true);
    notify("Preencha os três campos para continuar.");
    focusFirstInvalidField();
    return;
  }
  if (step === 2 && validIngredients.length !== ingredients.length) {
    setStepValidationAttempted(true);
    notify("Preencha o nome e a quantidade de cada ingrediente.");
    focusFirstInvalidField();
    return;
  }
  setStepValidationAttempted(false);
  if (step < 3) {
    setStep(step + 1);
  } else {
    setLoading(true);
    try {
      const res = await analisarReceita({
        nome: name,
        rendimento_g: Number(yieldAmount),
        porcao_g: Number(portion),
        ingredientes: validIngredients.map((item) => ({
          nome: item.name,
          quantidade: Number(item.quantity),
          unidade: item.unit,
        })),
      });
      setResultado(res);
      setGenerated(true);
    } catch {
      notify("Não foi possível calcular a tabela. Verifique se o servidor está rodando.");
    } finally {
      setLoading(false);
    }
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
};

  const navigate = (next: Page) => { setPage(next); setGenerated(false); };
  const largeText = textSize !== "normal";

  const toggleScreenReading = () => {
    if (!("speechSynthesis" in window)) {
      notify("A leitura em voz não está disponível neste navegador.");
      return;
    }
    if (isReading) {
      speechSession.current += 1;
      window.speechSynthesis.cancel();
      speechUtterance.current = null;
      setIsReading(false);
      return;
    }
    const content = document.querySelector(".login-page, .main")?.textContent?.replace(/\s+/g, " ").trim();
    if (!content) return;

    const chunks: string[] = [];
    let remaining = content;
    while (remaining.length > 180) {
      const breakAt = remaining.lastIndexOf(" ", 180);
      const end = breakAt > 80 ? breakAt : 180;
      chunks.push(remaining.slice(0, end).trim());
      remaining = remaining.slice(end).trim();
    }
    if (remaining) chunks.push(remaining);

    const session = speechSession.current + 1;
    speechSession.current = session;
    window.speechSynthesis.cancel();
    setIsReading(true);

    const speakChunk = (index: number) => {
      if (speechSession.current !== session) return;
      if (index >= chunks.length) {
        speechUtterance.current = null;
        setIsReading(false);
        return;
      }
      const speech = new SpeechSynthesisUtterance(chunks[index]);
      speech.lang = "pt-BR";
      speech.rate = 0.92;
      speechUtterance.current = speech;
      speech.onend = () => speakChunk(index + 1);
      speech.onerror = (event) => {
        if (event.error === "interrupted" && speechSession.current !== session) return;
        speechUtterance.current = null;
        setIsReading(false);
      };
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(speech);
    };

    speakChunk(0);
  };

  const speakDescription = (description: string) => {
    if (!("speechSynthesis" in window)) {
      notify("A descrição sonora não está disponível neste navegador.");
      return;
    }
    speechSession.current += 1;
    window.speechSynthesis.cancel();
    setIsReading(false);
    const speech = new SpeechSynthesisUtterance(description);
    speech.lang = "pt-BR";
    speech.rate = 0.9;
    speechUtterance.current = speech;
    speech.onend = () => { speechUtterance.current = null; };
    speech.onerror = () => { speechUtterance.current = null; };
    window.speechSynthesis.speak(speech);
  };

  const printNutritionLabel = () => {
    const label = document.querySelector(".nutrition-label");
    if (!label) {
      notify("Não foi possível preparar a tabela para impressão.");
      return;
    }

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      window.print();
      notify("Permita a abertura de janelas para imprimir no celular.");
      return;
    }

    printWindow.document.write(`<!doctype html>
      <html lang="pt-BR">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Tabela nutricional</title>
          <style>
            * { box-sizing: border-box; }
            body { margin: 0; padding: 24px 16px; background: #fff; color: #111; font-family: Arial, sans-serif; }
            .print-shell { width: min(400px, 100%); margin: 0 auto; }
            .nutrition-label { width: 100%; padding: 20px; border: 3px solid #111; background: #fff; color: #111; }
            .nutrition-table { width: 100%; border-collapse: collapse; color: #111; }
            .nutrition-table caption { text-align: left; }
            .nutrition-table caption strong { display: block; padding-bottom: 5px; border-bottom: 1px solid #111; font-size: 23px; letter-spacing: -.6px; }
            .nutrition-table caption span { display: block; margin: 6px 0; font-size: 11px; font-weight: 400; letter-spacing: 0; line-height: 1.4; }
            .nutrition-table th, .nutrition-table td { padding: 5px 1px; border-bottom: 1px solid #111; font-size: 11px; text-align: right; }
            .nutrition-table thead th { border-top: 8px solid #111; font-size: 10px; }
            .nutrition-table th:first-child { text-align: left; }
            .nutrition-table tbody tr:last-child > * { border-bottom: 4px solid #111; }
            .nutrition-label small { display: block; margin-top: 5px; font-size: 8px; }
            .mobile-print { width: 100%; min-height: 48px; margin-top: 22px; border: 0; border-radius: 12px; background: #194d3c; color: #fff; font: 700 14px Arial, sans-serif; }
            .print-help { margin: 10px 0 0; color: #333; font-size: 11px; line-height: 1.45; text-align: center; }
            @page { margin: 12mm; }
            @media print {
              body { padding: 0; }
              .mobile-print, .print-help { display: none; }
            }
          </style>
        </head>
        <body>
          <main class="print-shell">
            ${label.outerHTML}
            <button class="mobile-print" onclick="window.print()">Imprimir ou salvar em PDF</button>
            <p class="print-help">Se o menu não abrir automaticamente, toque no botão acima.</p>
          </main>
        </body>
      </html>`);
    printWindow.document.close();
    printWindow.document.title = name ? `Tabela nutricional — ${name}` : "Tabela nutricional";
    window.setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 350);
  };

  const accessibilityTools = (
    <>
      <aside className="accessibility-dock" aria-label="Recursos de acessibilidade">
        <button onClick={toggleScreenReading} className={isReading ? "active" : ""} aria-pressed={isReading} aria-label={isReading ? "Parar audiodescrição da tela" : "Ouvir audiodescrição da tela"} title="Audiodescrição"><Icon name="audio" /></button>
        <button onClick={() => setLibrasOpen(true)} aria-label="Abrir acessibilidade em Libras" title="Libras"><Icon name="hand" /></button>
        <button onClick={() => setAccessibilityOpen(true)} aria-label="Abrir ajustes visuais de acessibilidade" title="Ajustes visuais"><Icon name="accessibility" /></button>
      </aside>
      {accessibilityOpen && <div className="modal-backdrop" role="presentation" onMouseDown={() => setAccessibilityOpen(false)}><section className="modal accessibility-modal" role="dialog" aria-modal="true" aria-labelledby="accessibility-title" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setAccessibilityOpen(false)} aria-label="Fechar"><Icon name="close" /></button><span className="modal-icon"><Icon name="accessibility" size={28} /></span><h2 id="accessibility-title">Ajustes visuais</h2><p className="modal-description">Escolha a forma mais confortável de visualizar o conteúdo.</p><fieldset className="text-size-options"><legend>Tamanho das letras</legend><button type="button" className={textSize === "normal" ? "selected" : ""} onClick={() => setTextSize("normal")}><b>A</b><span>Normal</span></button><button type="button" className={textSize === "large" ? "selected" : ""} onClick={() => setTextSize("large")}><b>A</b><span>Grande 150%</span></button><button type="button" className={textSize === "extra" ? "selected" : ""} onClick={() => setTextSize("extra")}><b>A</b><span>Máximo 200%</span></button></fieldset><button type="button" className={`contrast-option ${highContrast ? "selected" : ""}`} onClick={() => setHighContrast(!highContrast)}><span className="contrast-symbol" aria-hidden="true"></span><span><strong>Alto contraste</strong><small>{highContrast ? "Ativado" : "Desativado"}</small></span><i>{highContrast ? "Ligado" : "Desligado"}</i></button><button type="button" className={`contrast-option theme-option ${darkMode ? "selected" : ""}`} onClick={() => setDarkMode(!darkMode)} aria-pressed={darkMode}><span className="theme-symbol" aria-hidden="true"><Icon name="moon" /></span><span><strong>Tema escuro</strong><small>Reduz a luminosidade das telas</small></span><i>{darkMode ? "Ligado" : "Desligado"}</i></button><button type="button" className={`contrast-option reinforced-text-option ${enhancedGrayText ? "selected" : ""}`} onClick={() => setEnhancedGrayText(!enhancedGrayText)} aria-pressed={enhancedGrayText}><span className="reinforced-text-symbol" aria-hidden="true">Aa</span><span><strong>Textos em maiúsculas</strong><small>Coloca todo o app em caixa alta e reforça textos cinza</small></span><i>{enhancedGrayText ? "Ligado" : "Desligado"}</i></button><button type="button" className={`contrast-option spacing-option ${increasedTextSpacing ? "selected" : ""}`} onClick={() => setIncreasedTextSpacing(!increasedTextSpacing)} aria-pressed={increasedTextSpacing}><span className="spacing-symbol" aria-hidden="true"><Icon name="arrow" size={18} /></span><span><strong>Espaçamento ampliado</strong><small>Aumenta linhas, letras e palavras sem cortar o texto</small></span><i>{increasedTextSpacing ? "Ligado" : "Desligado"}</i></button><fieldset className="color-vision-options"><legend>Adaptação para daltonismo</legend><p>Troca cores próximas por combinações mais fáceis de distinguir.</p><button type="button" className={colorVisionMode === "standard" ? "selected" : ""} onClick={() => setColorVisionMode("standard")} aria-pressed={colorVisionMode === "standard"}><span className="color-swatches standard" aria-hidden="true"><i></i><i></i><i></i></span><span><strong>Cores padrão</strong><small>Paleta original</small></span></button><button type="button" className={colorVisionMode === "protanopia" ? "selected" : ""} onClick={() => setColorVisionMode("protanopia")} aria-pressed={colorVisionMode === "protanopia"}><span className="color-swatches protanopia" aria-hidden="true"><i></i><i></i><i></i></span><span><strong>Protanopia</strong><small>Dificuldade com vermelho</small></span></button><button type="button" className={colorVisionMode === "deuteranopia" ? "selected" : ""} onClick={() => setColorVisionMode("deuteranopia")} aria-pressed={colorVisionMode === "deuteranopia"}><span className="color-swatches deuteranopia" aria-hidden="true"><i></i><i></i><i></i></span><span><strong>Deuteranopia</strong><small>Dificuldade com verde</small></span></button><button type="button" className={colorVisionMode === "tritanopia" ? "selected" : ""} onClick={() => setColorVisionMode("tritanopia")} aria-pressed={colorVisionMode === "tritanopia"}><span className="color-swatches tritanopia" aria-hidden="true"><i></i><i></i><i></i></span><span><strong>Tritanopia</strong><small>Dificuldade com azul</small></span></button></fieldset><button className="primary full-button" onClick={() => setAccessibilityOpen(false)}>Aplicar ajustes</button></section></div>}
      {librasOpen && <div className="modal-backdrop" role="presentation" onMouseDown={() => setLibrasOpen(false)}><section className="modal libras-modal" role="dialog" aria-modal="true" aria-labelledby="libras-title" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setLibrasOpen(false)} aria-label="Fechar"><Icon name="close" /></button><span className="modal-icon libras-icon"><Icon name="hand" size={29} /></span><span className="eyebrow">Acessibilidade</span><h2 id="libras-title">Atendimento em Libras</h2><p>Use este canal para solicitar apoio e orientação em Língua Brasileira de Sinais durante o uso do Rótulo Livre.</p><div className="libras-note"><Icon name="help" /><span>A tradução por vídeo estará disponível em uma próxima etapa. Os textos desta tela usam linguagem simples para facilitar a compreensão.</span></div><button className="primary full-button" onClick={() => setLibrasOpen(false)}>Entendi</button></section></div>}
    </>
  );

  const handleLogin = (event: React.FormEvent) => {
    event.preventDefault();
    setLoginAttempted(true);
    if (!loginEmail.trim() || !loginPassword) {
      setLoginError("Informe seu e-mail e sua senha para continuar.");
      focusFirstInvalidField();
      return;
    }
    if (loginPassword.length < 6) {
      setLoginError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    setLoginError("");
    setLoginAttempted(false);
    setIsAuthenticated(true);
  };

  if (!isAuthenticated) {
    return (
      <div className={`app login-app ${textSize === "large" ? "large-text" : ""} ${textSize === "extra" ? "extra-large-text" : ""} ${highContrast ? "high-contrast" : ""} ${darkMode ? "dark-theme" : ""} ${enhancedGrayText ? "enhanced-gray-text" : ""} ${increasedTextSpacing ? "wcag-text-spacing" : ""} color-mode-${colorVisionMode}`}>
        <a className="skip-link" href="#main-content">Pular para o conteúdo principal</a>
        <main className="login-page" id="main-content">
          <header className="login-brand">
            <span className="login-brand-mark"><Icon name="leaf" size={24} /></span>
            <strong>Rótulo Livre</strong>
          </header>

          <section className="login-intro">
            <span className="eyebrow">Seu rótulo começa aqui</span>
            <h1>Bem-vindo</h1>
            <p><strong>Entre para continuar criando rótulos claros, seguros e com a sua identidade.</strong></p>
          </section>

          <section className="login-card" aria-labelledby="login-title">
            <div className="login-card-heading">
              <span><Icon name="lock" /></span>
              <div><h2 id="login-title">Acesse sua conta</h2><p>Use seus dados para entrar.</p></div>
            </div>
            <form onSubmit={handleLogin} noValidate>
              <RequiredLegend />
              <label className="login-field">
                <span>E-mail <RequiredMark /></span>
                <div><Icon name="mail" /><input type="email" value={loginEmail} onChange={(event) => { setLoginEmail(event.target.value); setLoginError(""); }} placeholder="voce@exemplo.com" autoComplete="email" autoFocus required aria-invalid={loginAttempted && !loginEmail.trim()} aria-describedby={loginAttempted && !loginEmail.trim() ? "login-email-error" : undefined} /></div>
                {loginAttempted && !loginEmail.trim() && <small className="field-error" id="login-email-error">Informe seu e-mail.</small>}
              </label>
              <label className="login-field">
                <span>Senha <RequiredMark /></span>
                <div><Icon name="lock" /><input type={showPassword ? "text" : "password"} value={loginPassword} onChange={(event) => { setLoginPassword(event.target.value); setLoginError(""); }} placeholder="Digite sua senha" autoComplete="current-password" required aria-invalid={loginAttempted && !loginPassword} aria-describedby={loginAttempted && !loginPassword ? "login-password-error" : undefined} /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}><Icon name={showPassword ? "eyeOff" : "eye"} /></button></div>
                {loginAttempted && !loginPassword && <small className="field-error" id="login-password-error">Informe sua senha.</small>}
              </label>
              <div className="login-options">
                <label><input type="checkbox" /> <span>Lembrar de mim</span></label>
                <button type="button" onClick={() => setLoginError("Para recuperar sua senha, fale com o responsável pela sua conta.")}>Esqueci minha senha</button>
              </div>
              {loginError && <p className="login-error" role="alert">{loginError}</p>}
              <button className="primary login-submit" type="submit">Entrar <Icon name="arrow" /></button>
            </form>
            <p className="login-support">Ainda não tem acesso? <button type="button" onClick={() => setLoginError("O cadastro estará disponível em breve.")}>Criar uma conta</button></p>
          </section>
        </main>
        {accessibilityTools}
      </div>
    );
  }

  return (
    <div className={`app ${textSize === "large" ? "large-text" : ""} ${textSize === "extra" ? "extra-large-text" : ""} ${highContrast ? "high-contrast" : ""} ${darkMode ? "dark-theme" : ""} ${enhancedGrayText ? "enhanced-gray-text" : ""} ${increasedTextSpacing ? "wcag-text-spacing" : ""} color-mode-${colorVisionMode}`}>
      <a className="skip-link" href="#main-content">Pular para o conteúdo principal</a>
      <header className="header">
        <button className="logo" onClick={() => navigate("home")} aria-label="Ir para o início">
          <span><Icon name="leaf" size={22} /></span><strong>Rótulo Livre</strong>
        </button>
        <div className="header-actions">
          <button className="access-button" onClick={() => setAccessibilityOpen(true)} aria-label="Abrir ajustes de acessibilidade">Aa</button>
          <button className="help-button" onClick={() => setHelpOpen(true)} aria-label="Ajuda"><Icon name="help" /> <span>Ajuda</span></button>
          <button className="user-avatar" onClick={() => navigate("settings")} aria-label="Abrir configurações">{settings.ownerName.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</button>
        </div>
      </header>
      <nav className="bottom-nav" aria-label="Navegação principal">
        <button className={page === "home" ? "active" : ""} onClick={() => navigate("home")}><Icon name="home" />Início</button>
        <button className={page === "recipes" || page === "recipe-detail" || page === "wizard" ? "active" : ""} onClick={() => navigate("recipes")}><Icon name="recipe" />Receitas</button>
        <button className={page === "labels" || page === "label-detail" ? "active" : ""} onClick={() => navigate("labels")}><Icon name="label" />Tabelas</button>
        <button className={page === "settings" ? "active" : ""} onClick={() => navigate("settings")}><Icon name="settings" />Ajustes</button>
      </nav>

      <main className="main" id="main-content">
        {page === "home" && (
          <section className="home-page">
            <div className="welcome">
              <div>
                <span className="eyebrow">Olá, {settings.ownerName.split(" ")[0]}</span>
                <h1>Seu produto merece um rótulo só dele.</h1>
                <p>Da sua receita para a embalagem, de um jeito leve e descomplicado.</p>
                <button className="primary big" onClick={startRecipe}><Icon name="plus" /> Criar nova receita</button>
              </div>
              <div className="welcome-art" aria-hidden="true">
                <span className="art-leaf"><Icon name="leaf" size={44} /></span>
                <div className="mini-label"><b>FEITO POR VOCÊ</b><i></i><i></i><i></i><small>Rótulo Livre</small></div>
              </div>
            </div>
            <h2 className="section-title">É fácil assim</h2>
            <div className="how-grid">
              <article><span>1</span><div><h3>Conte sobre o produto</h3><p>Informe o nome, o rendimento total e o tamanho de cada porção.</p></div></article>
              <article><span>2</span><div><h3>Adicione os ingredientes</h3><p>Digite tudo o que usou e a quantidade de cada item.</p></div></article>
              <article><span>3</span><div><h3>Gere sua tabela</h3><p>Revise os alérgenos e imprima a informação nutricional.</p></div></article>
            </div>
            <div className="info-banner"><Icon name="help" /><div><strong>Primeira vez por aqui?</strong><p>Use o guia de ajuda. Ele explica cada campo com exemplos simples.</p></div><button onClick={() => setHelpOpen(true)}>Abrir guia</button></div>
          </section>
        )}

        {page === "recipes" && (
          <section className="list-page">
            <div className="list-heading"><div><span className="eyebrow">Seu espaço</span><h1>Minhas receitas</h1><p>Crie e acompanhe as receitas dos seus produtos.</p></div><button className="primary" onClick={startRecipe}><Icon name="plus" /> Nova receita</button></div>
            <article className="recipe-example-card">
              <div className="recipe-card-image"><img src={exampleRecipeImage} alt="Bolo caseiro de banana fatiado sobre uma tábua de madeira" /></div>
              <div className="recipe-card-content"><button className="inline-audio-button" onClick={() => speakDescription(recipeImageDescription)}><Icon name="audio" /><span>Ouvir descrição da imagem</span></button><span className="status-pill"><Icon name="check" size={14} /> Receita pronta</span><h2>Bolo integral de banana</h2><p>Banana, aveia, ovos, leite, canela e açúcar mascavo.</p><div className="recipe-meta"><span>8 porções</span><span>60 g por fatia</span></div><button className="secondary full-button" onClick={() => navigate("recipe-detail")}>Ver receita e tabela <Icon name="arrow" size={17} /></button></div>
            </article>
            <button className="new-item-card" onClick={startRecipe}><span><Icon name="plus" /></span><strong>Criar outra receita</strong><small>Adicione um novo produto ao seu espaço</small></button>
          </section>
        )}

        {page === "labels" && (
          <section className="list-page">
            <div className="list-heading"><div><span className="eyebrow">Seus documentos</span><h1>Tabelas nutricionais</h1><p>As tabelas geradas aparecerão aqui.</p></div></div>
            <article className="label-example-card">
              <div className="label-card-preview" aria-label="Prévia da tabela nutricional"><div><b>INFORMAÇÃO<br />NUTRICIONAL</b><i></i><i></i><i></i><i></i></div></div>
              <div className="label-card-content"><button className="inline-audio-button" onClick={() => speakDescription(tableImageDescription)}><Icon name="audio" /><span>Ouvir descrição</span></button><span className="status-pill"><Icon name="check" size={14} /> Tabela gerada</span><h2>Bolo integral de banana</h2><p>Porção de 60 g · 168 kcal</p><small>Atualizada hoje</small><button className="secondary full-button" onClick={() => navigate("label-detail")}>Visualizar tabela <Icon name="arrow" size={17} /></button></div>
            </article>
          </section>
        )}

        {page === "recipe-detail" && (
          <section className="example-detail-page">
            <button className="text-button" onClick={() => navigate("recipes")}><Icon name="back" size={18} /> Voltar para receitas</button>
            <div className="detail-heading"><span className="status-pill"><Icon name="check" size={14} /> Receita pronta</span><h1>Bolo integral de banana</h1><p>Uma receita macia, levemente doce e feita com ingredientes simples.</p></div>
            <div className="detail-image-block">
              <div className="detail-food-image"><img src={exampleRecipeImage} alt="Bolo caseiro de banana fatiado sobre uma tábua de madeira" /><a href="https://unsplash.com/@evangelinas_photography" target="_blank" rel="noreferrer">Foto: Evangelina Silina / Unsplash</a></div>
              <div className="detail-image-actions"><button className="audio-description-button" onClick={() => speakDescription(recipeImageDescription)}><Icon name="audio" /><span><strong>Ouvir descrição da imagem</strong><small>Audiodescrição do alimento</small></span></button></div>
            </div>
            <div className="recipe-facts"><div><span>Rendimento</span><strong>480 g</strong></div><div><span>Porções</span><strong>8 fatias</strong></div><div><span>Porção</span><strong>60 g</strong></div></div>
            <section className="detail-card"><h2>Ingredientes</h2><ul><li>4 bananas maduras</li><li>2 xícaras de aveia em flocos</li><li>2 ovos</li><li>½ xícara de leite</li><li>2 colheres de açúcar mascavo</li><li>Canela a gosto</li></ul><div className="allergen-box warning"><Icon name="help" /><div><strong>Alérgenos identificados</strong><p>Contém leite e ovos. Não contém glúten pelos ingredientes informados.</p></div></div></section>
            <section className="detail-card"><h2>Modo de preparo</h2><ol><li>Amasse as bananas até formar um creme.</li><li>Misture os ovos, o leite e o açúcar mascavo.</li><li>Acrescente a aveia e a canela.</li><li>Asse por aproximadamente 35 minutos.</li></ol></section>
            <section className="detail-card table-detail-card"><div className="table-detail-heading"><div><span className="eyebrow">Rótulo gerado</span><h2>Tabela nutricional</h2></div><button onClick={() => speakDescription(tableImageDescription)} aria-label="Ouvir descrição da imagem da tabela nutricional"><Icon name="audio" /><span>Ouvir descrição</span></button></div><ExampleNutritionLabel /></section>
          </section>
        )}

        {page === "label-detail" && (
          <section className="example-detail-page">
            <button className="text-button" onClick={() => navigate("labels")}><Icon name="back" size={18} /> Voltar para tabelas</button>
            <div className="detail-heading"><span className="status-pill"><Icon name="check" size={14} /> Tabela gerada</span><h1>Bolo integral de banana</h1><p>Informação nutricional calculada para uma porção de 60 g.</p></div>
            <section className="detail-card table-detail-card"><div className="table-detail-heading"><div><span className="eyebrow">Visualização</span><h2>Tabela nutricional</h2></div><button onClick={() => speakDescription(tableImageDescription)} aria-label="Ouvir descrição da tabela nutricional"><Icon name="audio" /><span>Ouvir descrição</span></button></div><ExampleNutritionLabel /><div className="label-detail-actions"><button className="primary" onClick={printNutritionLabel}><Icon name="print" /> Imprimir tabela</button><button className="secondary" onClick={() => navigate("recipe-detail")}><Icon name="recipe" /> Ver receita</button></div></section>
          </section>
        )}

        {page === "settings" && (
          <section className="settings-page">
            <div className="list-heading">
              <div><span className="eyebrow">Personalize seu espaço</span><h1>Configurações</h1><p>Deixe o Rótulo Livre preparado para o seu jeito de trabalhar.</p></div>
            </div>
            <form onSubmit={saveSettings} noValidate>
              <div className="settings-card">
                <div className="settings-card-title"><span><Icon name="recipe" /></span><div><h2>Você e seu negócio</h2><p>Essas informações identificam o seu espaço de trabalho.</p></div></div>
                <RequiredLegend />
                <div className="settings-grid">
                  <label className="form-field"><span>Seu nome <RequiredMark /></span><small>Como devemos chamar você</small><input value={settings.ownerName} onChange={(e) => setSettings({ ...settings, ownerName: e.target.value })} required aria-invalid={settingsValidationAttempted && !settings.ownerName.trim()} aria-describedby={settingsValidationAttempted && !settings.ownerName.trim() ? "owner-name-error" : undefined} />{settingsValidationAttempted && !settings.ownerName.trim() && <small className="field-error" id="owner-name-error">Informe seu nome.</small>}</label>
                  <label className="form-field"><span>Nome do negócio <RequiredMark /></span><small>Nome da sua marca ou produção</small><input value={settings.businessName} onChange={(e) => setSettings({ ...settings, businessName: e.target.value })} required aria-invalid={settingsValidationAttempted && !settings.businessName.trim()} aria-describedby={settingsValidationAttempted && !settings.businessName.trim() ? "business-name-error" : undefined} />{settingsValidationAttempted && !settings.businessName.trim() && <small className="field-error" id="business-name-error">Informe o nome do negócio.</small>}</label>
                  <label className="form-field full"><span>E-mail <RequiredMark /></span><small>Usado somente para identificar sua conta</small><input type="email" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} required aria-invalid={settingsValidationAttempted && !settings.email.trim()} aria-describedby={settingsValidationAttempted && !settings.email.trim() ? "settings-email-error" : undefined} />{settingsValidationAttempted && !settings.email.trim() && <small className="field-error" id="settings-email-error">Informe o e-mail.</small>}</label>
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card-title"><span><Icon name="label" /></span><div><h2>Padrões para novas receitas</h2><p>Economize tempo preenchendo automaticamente os campos mais usados.</p></div></div>
                <div className="settings-grid">
                  <label className="form-field"><span>Unidade mais usada</span><small>Aplicada a novos ingredientes</small><select value={settings.defaultUnit} onChange={(e) => setSettings({ ...settings, defaultUnit: e.target.value })}><option>g</option><option>kg</option><option>ml</option><option>L</option><option>un.</option></select></label>
                  <label className="form-field"><span>Porção padrão</span><small>Você poderá alterar em cada receita</small><div className="unit-input"><input type="number" min="1" value={settings.defaultPortion} onChange={(e) => setSettings({ ...settings, defaultPortion: e.target.value })} /><b>g</b></div></label>
                </div>
                <div className="toggle-list">
                  <label className="toggle-row"><div><strong>Alertas de alérgenos</strong><p>Avisar quando um ingrediente puder conter um alérgeno comum.</p></div><input type="checkbox" checked={settings.allergenAlerts} onChange={(e) => setSettings({ ...settings, allergenAlerts: e.target.checked })} /><span aria-hidden="true"></span></label>
                  <label className="toggle-row"><div><strong>Salvamento automático</strong><p>Manter um rascunho da receita neste dispositivo.</p></div><input type="checkbox" checked={settings.autosave} onChange={(e) => setSettings({ ...settings, autosave: e.target.checked })} /><span aria-hidden="true"></span></label>
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card-title"><span><Icon name="help" /></span><div><h2>Acessibilidade</h2><p>Ajuste a leitura da interface conforme sua necessidade.</p></div></div>
                <div className="access-options">
                  <button type="button" className={largeText ? "selected" : ""} onClick={() => setTextSize(largeText ? "normal" : "large")}><b>Aa</b><span><strong>Texto ampliado</strong><small>Aumenta textos e campos</small></span><i>{largeText ? "Ativado" : "Desativado"}</i></button>
                  <button type="button" className={highContrast ? "selected" : ""} onClick={() => setHighContrast(!highContrast)}><Icon name="settings" /><span><strong>Alto contraste</strong><small>Deixa cores e contornos mais fortes</small></span><i>{highContrast ? "Ativado" : "Desativado"}</i></button>
                </div>
              </div>
              <div className="settings-actions"><button type="button" className="secondary" onClick={() => navigate("home")}>Cancelar</button><button type="submit" className="primary"><Icon name="check" /> Salvar configurações</button></div>
            </form>
          </section>
        )}

        {page === "wizard" && !generated && (
          <section className="wizard">
            <button className="text-button" onClick={() => { setStepValidationAttempted(false); step > 1 ? setStep(step - 1) : navigate("recipes"); }}><Icon name="back" size={18} /> Voltar</button>
            <div className="wizard-heading">
              <div><span className="eyebrow">Nova receita</span><h1>{step === 1 ? "Vamos começar pelo básico" : step === 2 ? "Quais ingredientes você usou?" : "Confira antes de gerar"}</h1><p>{step === 1 ? "Preencha as informações principais do seu produto." : step === 2 ? "Adicione cada ingrediente e a quantidade usada na receita." : "Se precisar, volte e altere qualquer informação."}</p></div>
              <strong>Etapa {step} de 3</strong>
            </div>
            <div className="progress" aria-label={`Etapa ${step} de 3`}><i style={{ width: `${step * 33.333}%` }} /></div>

            {step === 1 && (
              <div className="step-card">
                <RequiredLegend />
                <label className="form-field"><span>Nome do produto <RequiredMark /></span><small>Como aparece na embalagem</small><input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Bolo integral de banana" required aria-invalid={stepValidationAttempted && !name.trim()} aria-describedby={stepValidationAttempted && !name.trim() ? "product-name-error" : undefined} />{stepValidationAttempted && !name.trim() && <small className="field-error" id="product-name-error">Informe o nome do produto.</small>}</label>
                <div className="two-columns">
                  <label className="form-field"><span>Rendimento total <RequiredMark /></span><small>Peso da receita pronta</small><div className="unit-input"><input type="number" min="1" value={yieldAmount} onChange={(e) => setYieldAmount(e.target.value)} placeholder="Ex.: 850" required aria-invalid={stepValidationAttempted && Number(yieldAmount) <= 0} aria-describedby={stepValidationAttempted && Number(yieldAmount) <= 0 ? "yield-error" : undefined} /><b>g</b></div>{stepValidationAttempted && Number(yieldAmount) <= 0 && <small className="field-error" id="yield-error">Informe um rendimento maior que zero.</small>}</label>
                  <label className="form-field"><span>Tamanho de uma porção <RequiredMark /></span><small>Quantidade consumida por vez</small><div className="unit-input"><input type="number" min="1" value={portion} onChange={(e) => setPortion(e.target.value)} placeholder="Ex.: 60" required aria-invalid={stepValidationAttempted && Number(portion) <= 0} aria-describedby={stepValidationAttempted && Number(portion) <= 0 ? "portion-error" : undefined} /><b>g</b></div>{stepValidationAttempted && Number(portion) <= 0 && <small className="field-error" id="portion-error">Informe uma porção maior que zero.</small>}</label>
                </div>
                <div className="hint"><Icon name="help" /><p><strong>Não sabe o tamanho da porção?</strong> Use como referência uma unidade do seu produto, como 1 fatia ou 1 biscoito.</p></div>
              </div>
            )}

            {step === 2 && (
              <div className="step-card">
                <RequiredLegend />
                <div className="ingredient-head"><span>Ingrediente <RequiredMark /></span><span>Quantidade usada <RequiredMark /></span></div>
                <div className="ingredient-list">
                  {ingredients.map((item, index) => (
                    <div className="ingredient-row" key={item.id}>
                      <label><span>Ingrediente {index + 1} <RequiredMark /></span><input autoFocus={index === 0} value={item.name} onChange={(e) => setIngredients(ingredients.map((current) => current.id === item.id ? { ...current, name: e.target.value } : current))} placeholder="Ex.: Farinha de trigo" required aria-invalid={stepValidationAttempted && !item.name.trim()} aria-describedby={stepValidationAttempted && !item.name.trim() ? `ingredient-name-error-${index}` : undefined} />{stepValidationAttempted && !item.name.trim() && <small className="field-error" id={`ingredient-name-error-${index}`}>Informe o ingrediente.</small>}</label>
                      <label><span>Quantidade <RequiredMark /></span><div className="quantity-input"><input inputMode="decimal" value={item.quantity} onChange={(e) => setIngredients(ingredients.map((current) => current.id === item.id ? { ...current, quantity: e.target.value } : current))} placeholder="0" required aria-invalid={stepValidationAttempted && Number(item.quantity) <= 0} aria-describedby={stepValidationAttempted && Number(item.quantity) <= 0 ? `ingredient-quantity-error-${index}` : undefined} /><select value={item.unit} onChange={(e) => setIngredients(ingredients.map((current) => current.id === item.id ? { ...current, unit: e.target.value } : current))}><option>g</option><option>kg</option><option>ml</option><option>L</option><option>un.</option></select></div>{stepValidationAttempted && Number(item.quantity) <= 0 && <small className="field-error" id={`ingredient-quantity-error-${index}`}>Informe uma quantidade maior que zero.</small>}</label>
                      <button className="remove-button" onClick={() => ingredients.length > 1 ? setIngredients(ingredients.filter((current) => current.id !== item.id)) : notify("A receita precisa ter pelo menos um ingrediente.")} aria-label={`Remover ingrediente ${index + 1}`}><Icon name="trash" /></button>
                    </div>
                  ))}
                </div>
                <button className="add-ingredient" onClick={() => setIngredients([...ingredients, emptyIngredient()])}><Icon name="plus" /> Adicionar ingrediente</button>
              </div>
            )}

            {step === 3 && (
              <div className="step-card review-card">
                <div className="review-block"><span>Produto</span><strong>{name}</strong><p>Rendimento: {yieldAmount} g · Porção: {portion} g · Aproximadamente {Math.max(1, Math.floor(Number(yieldAmount) / Number(portion)))} porções</p><button onClick={() => { setStepValidationAttempted(false); setStep(1); }}>Editar informações</button></div>
                <div className="review-block"><span>Ingredientes ({validIngredients.length})</span><strong>{validIngredients.map((item) => item.name).join(", ")}</strong><button onClick={() => { setStepValidationAttempted(false); setStep(2); }}>Editar ingredientes</button></div>
                {settings.allergenAlerts && <div className={`allergen-box ${allergens.length ? "warning" : ""}`}><Icon name={allergens.length ? "help" : "check"} /><div><strong>{allergens.length ? "Atenção aos alérgenos" : "Nenhum alérgeno identificado"}</strong><p>{allergens.length ? `Identificamos: ${allergens.join(", ")}. Confirme essa informação antes de usar o rótulo.` : "Não encontramos alérgenos comuns nos nomes informados."}</p></div></div>}
              </div>
            )}

            <button className="primary" onClick={continueStep} disabled={loading}>{step === 3 ? (loading ? "Calculando..." : "Gerar tabela nutricional") : "Continuar"} <Icon name={step === 3 ? "check" : "arrow"} /></button>
          </section>
        )}

        {page === "wizard" && generated && resultado && (
          <section className="result-page">
            <div className="result-heading"><span className="success-icon"><Icon name="check" size={28} /></span><span className="eyebrow">Tudo pronto</span><h1>Sua tabela foi gerada!</h1><p>Revise os dados abaixo antes de usar na embalagem.</p></div>
            <div className="result-layout">
              <div className="nutrition-label">
                <table className="nutrition-table">
                  <caption><strong>INFORMAÇÃO NUTRICIONAL</strong><span>Porções por embalagem: cerca de {Math.max(1, Math.floor(Number(yieldAmount) / Number(portion)))}<br />Porção de {portion} g</span></caption>
                  <thead><tr><th scope="col">Nutriente</th><th scope="col">Quantidade por porção</th><th scope="col">%VD*</th></tr></thead>
                  <tbody>
                    {LINHAS_NUTRICIONAIS.map(([rotulo, chave, unidade]) => (
                      <tr key={chave}><th scope="row">{rotulo}</th><td>{formatar(resultado.por_porcao[chave])} {unidade}</td><td>{resultado.vd_por_porcao[chave]}%</td></tr>
                    ))}
                  </tbody>
                </table>
                <small>*Percentual de valores diários fornecidos pela porção.</small>
              </div>
              <div className="result-details"><h2>{name}</h2><div><span>Ingredientes</span><p>{validIngredients.map((item) => item.name).join(", ")}.</p></div><div><span>Alérgenos</span><p>{resultado.alergenicos.length ? `ALÉRGICOS: CONTÉM ${resultado.alergenicos.join(", ").toUpperCase()}.` : "Nenhum alérgeno comum identificado."}</p></div>{resultado.avisos.length > 0 && <div className="legal-note" role="alert"><Icon name="help" /><p>{resultado.avisos.join(" ")}</p></div>}<div className="legal-note"><Icon name="help" /><p>Dados: TACO 4ª ed. (NEPA/Unicamp); %VD conforme IN 75/2020 da ANVISA. Valores estimados para fins acadêmicos. Consulte um nutricionista antes do uso comercial.</p></div><button className="primary print-button" onClick={printNutritionLabel}><Icon name="print" /> Imprimir tabela</button><button className="secondary full-button" onClick={startRecipe}>Criar outra receita</button></div>
            </div>
          </section>
        )}
      </main>

      {helpOpen && <div className="modal-backdrop" role="presentation" onMouseDown={() => setHelpOpen(false)}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="help-title" onMouseDown={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setHelpOpen(false)} aria-label="Fechar"><Icon name="close" /></button><span className="modal-icon"><Icon name="help" size={28} /></span><h2 id="help-title">Como criar uma tabela?</h2><ol><li><b>Informe o produto:</b> nome, peso total e tamanho da porção.</li><li><b>Liste os ingredientes:</b> escreva um por vez com sua quantidade.</li><li><b>Revise:</b> confira os dados e os alertas de alérgenos.</li><li><b>Gere e imprima:</b> salve a tabela para consultar um profissional.</li></ol><button className="primary full-button" onClick={() => setHelpOpen(false)}>Entendi</button></section></div>}
      {accessibilityTools}
      {toast && <div className="toast" role="status"><Icon name="check" />{toast}</div>}
      <button className="contrast-fab" onClick={() => setHighContrast(!highContrast)} aria-pressed={highContrast}>Contraste</button>
    </div>
  );
}
