import { UtensilsCrossed, Sparkles, Motorbike, MessageCircle, Pizza } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import chefPizzaImg from "../assets/logo.png";
import { smoothScrollTo } from "../lib/smoothScroll";

export default function Hero() {
  const { settings } = useTheme();

  const scrollToMenu = () => {
    smoothScrollTo("cardapio", { duration: 1200, offset: -70 });
  };

  return (
    <section className="relative w-full bg-white select-none overflow-hidden font-sans-montserrat">
      {/* ── Faixa Tricolor Italiana de Topo (Verde, Branco, Vermelho) ── */}
      <div className="w-full h-[4px] flex">
        <div className="flex-1 bg-[#008C45]" />
        <div className="w-1/3 bg-white" />
        <div className="flex-1 bg-[#C5161D]" />
      </div>

      {/* ── IMAGEM PRINCIPAL DO CHEFE COM PIZZA NA MÃO (HOME) ── */}
      <div className="relative w-full bg-gradient-to-b from-stone-50 via-white to-stone-50/50 flex flex-col items-center justify-center pt-6 pb-4 sm:pt-10 sm:pb-6 overflow-hidden">
        {/* Efeito decorativo sutil de fundo */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] bg-red-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Imagem do Chefe com Pizza na Mão em Destaque */}
        <div className="relative z-10 w-full max-w-xl mx-auto px-4 flex flex-col items-center">
          <div className="relative group">
            <img
              src={chefPizzaImg}
              alt="Bom Sabor Restaurante e Pizzaria - Chefe com Pizza"
              className="w-full h-auto max-h-[46vh] sm:max-h-[58vh] md:max-h-[66vh] object-contain drop-shadow-2xl transition-transform duration-500 hover:scale-102"
              style={{
                filter: "drop-shadow(0 14px 28px rgba(0,0,0,0.12))",
              }}
            />
          </div>
        </div>
      </div>

      {/* ── APRESENTAÇÃO, TAGLINE & BOTÕES DE AÇÃO ── */}
      <div className="relative w-full max-w-4xl mx-auto px-4 sm:px-6 pb-12 pt-2 text-center flex flex-col items-center">
        
        {/* Badge da Cidade */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 border border-red-200 shadow-xs mb-3">
          <Pizza size={14} className="text-[#C5161D]" />
          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#C5161D]">
            Pizzaria &amp; Restaurante • Itu - SP
          </span>
        </div>

        {/* Tagline */}
        <p className="text-sm sm:text-base md:text-lg leading-relaxed mb-8 font-semibold max-w-2xl text-stone-700 whitespace-pre-line">
          {settings.heroTagline}
        </p>

        {/* Botões de Ação (CTAs) */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto mb-10">
          <button
            onClick={scrollToMenu}
            className="group relative w-full sm:w-auto px-8 sm:px-12 py-3.5 sm:py-4 bg-gradient-to-r from-[#C5161D] via-[#D32F2F] to-[#B71C1C] hover:from-[#9B1015] hover:to-[#C5161D] text-white font-black text-xs sm:text-sm tracking-[0.2em] uppercase rounded-full shadow-lg shadow-red-700/25 hover:shadow-red-700/40 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer overflow-hidden"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              <Pizza size={16} />
              <span>{settings.heroButtonText}</span>
            </span>
            <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
          </button>

          <a
            href={settings.heroWhatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-8 sm:px-12 py-3.5 sm:py-4 bg-white hover:bg-stone-50 text-stone-800 hover:text-[#008C45] font-black text-xs sm:text-sm tracking-[0.18em] uppercase rounded-full border-2 border-green-600/30 hover:border-[#008C45] transition-all duration-300 hover:scale-105 shadow-md cursor-pointer"
          >
            <MessageCircle size={18} className="text-[#008C45]" />
            {settings.heroButtonWhatsappText}
          </a>
        </div>

        {/* Selos de Qualidade */}
        <div className="w-full max-w-3xl border-t border-stone-200/80 pt-6">
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {([
              { Icon: UtensilsCrossed, label: "Massa Artesanal", sub: "Forno Quente & Crocante" },
              { Icon: Sparkles, label: "100% Fresco", sub: "Ingredientes Selecionados" },
              { Icon: Motorbike, label: "Entrega Rápida", sub: "Quentinho em Itu - SP" },
            ] as const).map(({ Icon, label, sub }, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-1.5 p-2.5 sm:p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70 shadow-xs hover:border-red-200 transition-colors"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center bg-white border border-stone-200 text-[#C5161D] shadow-xs">
                  <Icon size={18} />
                </div>
                <p className="text-[10px] sm:text-xs font-black uppercase tracking-wide text-stone-900 leading-tight text-center">
                  {label}
                </p>
                <p className="text-[9px] font-semibold text-stone-400 hidden sm:block text-center">
                  {sub}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Linha divisória inferior tricolor */}
      <div className="w-full h-[3px] flex">
        <div className="flex-1 bg-[#008C45]" />
        <div className="w-1/3 bg-stone-100" />
        <div className="flex-1 bg-[#C5161D]" />
      </div>
    </section>
  );
}
