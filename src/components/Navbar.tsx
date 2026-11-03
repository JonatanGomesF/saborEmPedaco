import { useState, useEffect } from "react";
import { Menu, X, ShoppingCart, Pizza } from "lucide-react";
import { useCart } from "../context/CartContext";
import logoImg from "../assets/logo.png";
import { smoothScrollTo } from "../lib/smoothScroll";

type NavbarProps = {
  onOpenCart: () => void;
};

export default function Navbar({ onOpenCart }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const { totalItems } = useCart();
  const [animateCart, setAnimateCart] = useState(false);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      smoothScrollTo(href, { duration: 1200, offset: -70 });
    }
  };

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (window.location.pathname === "/" || window.location.pathname === "") {
      e.preventDefault();
      smoothScrollTo(0, { duration: 1200 });
    }
  };

  useEffect(() => {
    if (totalItems === 0) return;
    setAnimateCart(true);
    const timer = setTimeout(() => setAnimateCart(false), 600);
    return () => clearTimeout(timer);
  }, [totalItems]);

  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-md border-b border-stone-200/60 shadow-xs font-sans-montserrat transition-colors duration-300"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.96)",
        color: "var(--body-text-color)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between">

        {/* ── Logo ── */}
        <a
          href="/"
          onClick={handleLogoClick}
          className="flex items-center gap-2.5 sm:gap-3 transition-all duration-300 hover:opacity-95 active:scale-95 group cursor-pointer"
        >
          <img
            src={logoImg}
            alt="Bom Sabor Restaurante"
            className="w-12 h-12 sm:w-13 sm:h-13 object-contain rounded-full shadow-sm border border-red-500/20 bg-white p-0.5 flex-shrink-0"
          />

          {/* Nome e Slogan Pill */}
          <span className="flex flex-col items-start gap-1 leading-none">
            <span
              className="font-black text-base sm:text-lg tracking-tight"
              style={{
                fontFamily: "var(--font-family)",
              }}
            >
              <span className="text-[#C5161D]">Bom Sabor</span>{" "}
              <span className="text-[#008C45]">restaurante</span>
            </span>

            {/* Badge Pizzaria e Restaurante Itu */}
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#18181B] border border-stone-800 shadow-xs select-none">
              <Pizza size={9} className="text-[#C5161D] flex-shrink-0" strokeWidth={2.5} />
              <span className="text-[7px] sm:text-[8px] font-black tracking-[0.14em] uppercase text-white leading-none">
                PIZZARIA &amp; RESTAURANTE
              </span>
              <span className="w-1 h-1 rounded-full bg-[#008C45] flex-shrink-0" />
              <span className="text-[7px] sm:text-[8px] font-black tracking-[0.14em] uppercase text-stone-300 leading-none">
                ITU - SP
              </span>
            </span>
          </span>
        </a>

        {/* ── Desktop nav ── */}
        <nav className="hidden md:flex items-center gap-8 lg:gap-10 ml-6">
          {[
            { href: "#cardapio", label: "Cardápio" },
            { href: "#contato", label: "Contato" },
            { href: "#sobre", label: "Sobre Nós" },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="text-[11px] font-black uppercase tracking-[0.18em] relative py-2 transition-colors duration-300 cursor-pointer text-stone-600 hover:text-[#C5161D]
                         after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:h-[2px] after:w-0
                         hover:after:w-full after:bg-[#C5161D] after:transition-all after:duration-300"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* ── Cart + mobile toggle ── */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            id="cart-button-desktop"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onOpenCart(); }}
            className={`relative flex items-center justify-center w-10 h-10 rounded-2xl bg-stone-100 hover:bg-red-50 text-stone-700 hover:text-[#C5161D] cursor-pointer transition-all duration-300 ${animateCart ? "animate-cart-pop" : ""}`}
          >
            <ShoppingCart size={19} />
            {totalItems > 0 && (
              <span
                className="absolute -top-1 -right-1 bg-[#C5161D] text-white text-[9.5px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-scale-up"
              >
                {totalItems}
              </span>
            )}
          </button>

          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 text-stone-700 hover:text-[#C5161D] transition-colors cursor-pointer"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* ── Mobile menu ── */}
      <div
        className="md:hidden overflow-hidden transition-all duration-300 ease-in-out border-t border-stone-200/60 bg-white"
        style={{
          maxHeight: open ? "16rem" : "0",
          opacity: open ? "1" : "0",
          paddingTop: open ? "1rem" : "0",
          paddingBottom: open ? "1rem" : "0",
        }}
      >
        <nav className="flex flex-col px-6 gap-4">
          {[
            { href: "#cardapio", label: "Cardápio" },
            { href: "#contato", label: "Contato" },
            { href: "#sobre", label: "Sobre Nós" },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                setOpen(false);
                handleNavClick(e, link.href);
              }}
              className="text-[12px] font-black uppercase tracking-[0.18em] text-stone-700 hover:text-[#C5161D] py-1 transition-all duration-200 cursor-pointer"
            >
              {link.label}
            </a>
          ))}

          <button
            type="button"
            id="cart-button-mobile"
            onClick={() => { onOpenCart(); setOpen(false); }}
            className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#C5161D] text-white font-black hover:bg-[#9B1015] transition-all text-xs tracking-wider cursor-pointer shadow-sm shadow-red-900/20"
          >
            <ShoppingCart size={16} />
            <span>{totalItems} item(ns) no carrinho</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
