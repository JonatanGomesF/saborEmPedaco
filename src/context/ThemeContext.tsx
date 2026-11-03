import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../services/supabase";

export interface ThemeSettings {
  // Cores
  primaryColor: string;
  primaryHover: string;
  bgColor: string;
  darkBgColor: string;
  titleColor: string;
  subtitleColor: string;
  bodyTextColor: string;
  lightTextColor: string;

  // Fontes
  fontFamily: string;

  // Seção Hero
  heroTitle: string;
  heroBadge: string;
  heroTagline: string;
  heroButtonText: string;
  heroButtonWhatsappText: string;
  heroWhatsappLink: string;
  heroBgImage: string;

  // Seção Sobre Nós
  aboutTitle: string;
  aboutText: string;
  aboutLeftTitle: string;
  aboutLeftDesc: string;
  aboutRightTitle: string;
  aboutRightDesc: string;
  aboutImages: string[];

  // Seção Banner Meio (Parallax)
  middleTitle: string;
  middleSubtitle: string;
  middleButtonText: string;
  middleBgImage: string;

  // Seção Contato
  contactTitle: string;
  contactSubtitle: string;
  contactPhone: string;
  contactHours: string;

  // Rodapé
  footerCopy: string;

  // Custom CSS livre
  customCss: string;
}

export const defaultThemeSettings: ThemeSettings = {
  primaryColor: "#C5161D",
  primaryHover: "#9B1015",
  bgColor: "#FFFFFF",
  darkBgColor: "#18181B",
  titleColor: "#1C1917",
  subtitleColor: "#008C45",
  bodyTextColor: "#334155",
  lightTextColor: "#FFFFFF",
  fontFamily: "'Montserrat', sans-serif",
  heroTitle: "Bom Sabor restaurante",
  heroBadge: "PIZZARIA & RESTAURANTE • ITUS - SP",
  heroTagline: "O autêntico sabor da pizza artesanal e pratos especiais!\nMassas frescas, ingredientes selecionados e entrega quentinha na sua casa.",
  heroButtonText: "Ver Cardápio",
  heroButtonWhatsappText: "Pedir no WhatsApp",
  heroWhatsappLink: "https://wa.me/5511973288608",
  heroBgImage: "",
  aboutTitle: "Sobre o Bom Sabor restaurante",
  aboutText:
    "O Bom Sabor Restaurante e Pizzaria é tradição em sabor e qualidade. Preparamos pizzas de massa artesanal crocante, recheios generosos e pratos executivos com receitas que conquistam a cada garfada e cada fatia.\nVenha nos visitar ou receba no conforto da sua casa!",
  aboutLeftTitle: "MASSA ARTESANAL & FORNO",
  aboutLeftDesc: "Massa leve de fermentação cuidadosa, assada no ponto com queijo derretido e recheios caprichados.",
  aboutRightTitle: "QUALIDADE & TRADIÇÃO",
  aboutRightDesc: "Ingredientes selecionados do dia, molho de tomate temperado e o melhor Catupiry.",
  aboutImages: [],
  middleTitle: "SABOR, QUALIDADE E TRADIÇÃO EM ITU",
  middleSubtitle:
    "Pizzas com mais de 50 sabores salgados e doces, opção meio a meio para todos os tamanhos, bordas recheadas e muito mais!",
  middleButtonText: "ESCOLHER MINHA PIZZA",
  middleBgImage: "",
  contactTitle: "CONTATO & ATENDIMENTO",
  contactSubtitle: "Bom Sabor Restaurante • Delivery & Retirada",
  contactPhone: "(11) 97328-8608",
  contactHours: "Ter - Domingo: 18h às 23h30\nAlmoço: 11h às 14h30",
  footerCopy: "© 2026 BOM SABOR RESTAURANTE. TODOS OS DIREITOS RESERVADOS.",
  customCss: "",
};

interface ThemeContextType {
  settings: ThemeSettings;
  updateSettings: (newSettings: Partial<ThemeSettings>) => Promise<boolean>;
  loading: boolean;
  refreshTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

const THEME_STORAGE_KEY = "bomsabor-theme-settings";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>(() => {
    if (typeof localStorage === "undefined") return defaultThemeSettings;
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved) {
      try {
        return { ...defaultThemeSettings, ...JSON.parse(saved) };
      } catch {
        return defaultThemeSettings;
      }
    }
    return defaultThemeSettings;
  });
  const [loading, setLoading] = useState(true);

  // Injetar estilos dinamicamente
  const applyStyles = (theme: ThemeSettings) => {
    let styleVarsEl = document.getElementById("dynamic-theme-vars");
    if (!styleVarsEl) {
      styleVarsEl = document.createElement("style");
      styleVarsEl.id = "dynamic-theme-vars";
      document.head.appendChild(styleVarsEl);
    }
    styleVarsEl.innerHTML = `
      :root {
        --primary-color: ${theme.primaryColor};
        --primary-hover: ${theme.primaryHover};
        --bg-color: ${theme.bgColor};
        --dark-bg-color: ${theme.darkBgColor};
        --title-color: ${theme.titleColor};
        --subtitle-color: ${theme.subtitleColor};
        --body-text-color: ${theme.bodyTextColor};
        --light-text-color: ${theme.lightTextColor};
        --font-family: ${theme.fontFamily};
      }
      body {
        font-family: var(--font-family) !important;
        background-color: var(--bg-color);
        color: var(--body-text-color);
      }
    `;

    let styleCssEl = document.getElementById("dynamic-theme-css");
    if (!styleCssEl) {
      styleCssEl = document.createElement("style");
      styleCssEl.id = "dynamic-theme-css";
      document.head.appendChild(styleCssEl);
    }
    styleCssEl.innerHTML = theme.customCss || "";
  };

  const loadTheme = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("site_theme")
        .select("theme_data")
        .eq("id", 1)
        .single();

      if (!error && data?.theme_data) {
        const mergedSettings = { ...defaultThemeSettings, ...data.theme_data };
        setSettings(mergedSettings);
        localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(mergedSettings));
        applyStyles(mergedSettings);
      } else {
        applyStyles(settings);
      }
    } catch (err) {
      console.warn("Erro ao buscar tema do Supabase, utilizando local/default:", err);
      applyStyles(settings);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTheme();
  }, []);

  useEffect(() => {
    applyStyles(settings);
  }, [settings]);

  const updateSettings = async (newSettings: Partial<ThemeSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(updated));
    applyStyles(updated);

    try {
      const { error } = await supabase.from("site_theme").upsert({
        id: 1,
        theme_data: updated,
        updated_at: new Date().toISOString(),
      });

      if (error) {
        console.error("Erro ao salvar tema no Supabase:", error);
        return false;
      }
      return true;
    } catch (err) {
      console.error("Erro na requisição para salvar tema:", err);
      return false;
    }
  };

  return (
    <ThemeContext.Provider value={{ settings, updateSettings, loading, refreshTheme: loadTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme deve ser usado dentro de ThemeProvider");
  }
  return context;
}
