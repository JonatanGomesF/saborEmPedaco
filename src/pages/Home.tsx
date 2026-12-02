import Hero from "../components/Hero";
import { useEffect, useMemo, useState } from "react";
import ProductCard from "../components/ProductCard";
import PromotionBanner from "../components/PromotionBanner";
import ProductModal from "../components/ProductModal";
import { useCart } from "../context/CartContext";
import { usePromotions } from "../hooks/usePromotions";
import {
  fetchProductAvailability,
  getProductAvailability,
  PRODUCT_AVAILABILITY_EVENT,
  subscribeProductAvailability,
} from "../lib/productAvailability";
import { fetchMenuCatalog, getMenuCatalog, subscribeMenuCatalog } from "../lib/menuCatalog";
import type { Product } from "../data/products";
import { Phone, Clock, MapPin, Sparkles, MessageCircle, ChevronUp, ShieldCheck, Heart, Navigation, PauseCircle, Pizza } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import logoImg from "../assets/logo.png";
import marmitaImg from "../assets/marmita.jpg";
import { smoothScrollTo } from "../lib/smoothScroll";

export default function Home() {
  const { addToCart } = useCart();
  const promotions = usePromotions();
  const { settings } = useTheme();
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isHalfAndHalfMode, setIsHalfAndHalfMode] = useState(false);
  const [catalog, setCatalog] = useState(() => getMenuCatalog());
  const [availability, setAvailability] = useState(() => getProductAvailability());
  const [modalOpen, setModalOpen] = useState(false);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>("all");

  const availableProducts = useMemo(() => {
    return catalog.products.map((product) => {
      const category = catalog.categories.find((c) => c.id === product.categoryId);
      const categoryAvailable = category?.available !== false;
      const productAvailable = product.available !== false && availability[product.id] !== false;
      const promotion = promotions.find((p) => p.product_id === product.id && p.active);
      const hasDbPromo = !!promotion;
      return {
        ...product,
        available: categoryAvailable && productAvailable,
        promotionActive: hasDbPromo || Boolean(product.promotionActive),
        promotionalPrice: hasDbPromo
          ? product.price - promotion.discount
          : product.promotionalPrice,
      };
    });
  }, [catalog.products, catalog.categories, availability, promotions]);

  const allPizzas = useMemo(() => {
    return availableProducts.filter(
      (p) => p.isPizza || p.categoryId?.includes("pizza") || p.categoryId === "promocoes"
    );
  }, [availableProducts]);

  const liveSelectedProduct = useMemo(() => {
    if (!selectedProduct) return null;
    return availableProducts.find((p) => p.id === selectedProduct.id) ?? selectedProduct;
  }, [selectedProduct, availableProducts]);

  useEffect(() => {
    const updateCatalog = () => setCatalog(getMenuCatalog());
    const updateAvailability = () => setAvailability(getProductAvailability());
    const unsubscribeAvailability = subscribeProductAvailability(updateAvailability);
    const unsubscribeCatalog = subscribeMenuCatalog((latest) => {
      setCatalog(latest);
    });

    fetchMenuCatalog().then((latest) => {
      setCatalog((prev) => (JSON.stringify(prev) !== JSON.stringify(latest) ? latest : prev));
    });
    fetchProductAvailability().then((latest) => {
      setAvailability((prev) => (JSON.stringify(prev) !== JSON.stringify(latest) ? latest : prev));
    });

    const heartbeat = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchMenuCatalog().then((latest) => {
        setCatalog((prev) => {
          if (JSON.stringify(prev) !== JSON.stringify(latest)) {
            return latest;
          }
          return prev;
        });
      });
      fetchProductAvailability().then((latest) => {
        setAvailability((prev) => {
          if (JSON.stringify(prev) !== JSON.stringify(latest)) {
            return latest;
          }
          return prev;
        });
      });
    }, 3500);

    const handleFocusSync = () => {
      if (typeof document !== "undefined" && !document.hidden) {
        fetchMenuCatalog().then((latest) => {
          setCatalog((prev) => (JSON.stringify(prev) !== JSON.stringify(latest) ? latest : prev));
        });
        fetchProductAvailability().then((latest) => {
          setAvailability((prev) => (JSON.stringify(prev) !== JSON.stringify(latest) ? latest : prev));
        });
      }
    };

    window.addEventListener("focus", handleFocusSync);
    document.addEventListener("visibilitychange", handleFocusSync);
    window.addEventListener("storage", updateCatalog);
    window.addEventListener("storage", updateAvailability);
    window.addEventListener("bomsabor-menu-catalog-updated", updateCatalog);
    window.addEventListener(PRODUCT_AVAILABILITY_EVENT, updateAvailability);

    return () => {
      clearInterval(heartbeat);
      window.removeEventListener("focus", handleFocusSync);
      document.removeEventListener("visibilitychange", handleFocusSync);
      window.removeEventListener("storage", updateCatalog);
      window.removeEventListener("storage", updateAvailability);
      window.removeEventListener("bomsabor-menu-catalog-updated", updateCatalog);
      window.removeEventListener(PRODUCT_AVAILABILITY_EVENT, updateAvailability);
      unsubscribeAvailability();
      unsubscribeCatalog();
    };
  }, []);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const scrollToMenu = () => {
    smoothScrollTo("cardapio", { duration: 1200, offset: -70 });
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      alert("Por favor, preencha todos os campos do formulário.");
      return;
    }

    const phoneClean = settings.contactPhone.replace(/[^0-9]/g, "");
    const phoneWhatsApp = phoneClean.startsWith("55") ? phoneClean : "55" + phoneClean;

    const msg = `*Mensagem de Contato - Bom Sabor restaurante*\n\n*Nome:* ${name}\n*E-mail:* ${email}\n*Mensagem:* ${message}`;
    window.open(`https://wa.me/${phoneWhatsApp}?text=${encodeURIComponent(msg)}`, "_blank");
    
    setName("");
    setEmail("");
    setMessage("");
  };

  const specialtyDishes = [
    { name: "Pizzas Tradicionais", img: logoImg },
    { name: "Pizzas Especiais", img: logoImg },
    { name: "Pizzas Doces", img: logoImg },
    { name: "Disk Marmitex", img: marmitaImg },
  ];

  const addressString = "R. Cecília M. de Mattos, 819-881 - Jardim Sao Jose, Itu - SP";
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressString)}`;

  return (
    <div className="min-h-screen bg-white text-stone-800 font-sans-montserrat">
      
      {/* Hero section */}
      <section id="inicio">
        <Hero />
        <PromotionBanner />
      </section>

      {/* ── CARDÁPIO / MENU ── */}
      <section
        id="cardapio"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20"
      >
        <div className="text-center mb-10 space-y-3">
          <span className="text-[11px] font-black text-[#C5161D] tracking-[0.22em] uppercase bg-red-50 border border-red-200 px-4 py-1.5 rounded-full inline-block shadow-xs">
            Cardápio Completo
          </span>

          <h2 className="text-3xl md:text-5xl font-black text-stone-900 tracking-tight">
            Nossos Sabores
          </h2>

          <p className="text-stone-500 text-sm md:text-base max-w-lg mx-auto font-medium leading-relaxed">
            Mais de 50 opções de pizzas com massa fresca artesanal, opção Meio a Meio para todos os tamanhos e disk marmitex caprichado!
          </p>
        </div>

        {/* ── BANNER DESTACADO: MONTE SUA PIZZA MEIO A MEIO ── */}
        <div className="mb-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#C5161D] via-[#D32F2F] to-[#B71C1C] text-white shadow-xl shadow-red-900/15 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="space-y-2 text-center md:text-left relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-[10px] font-black tracking-wider uppercase backdrop-blur-xs">
              <Pizza size={13} /> Monte do Seu Jeito
            </span>
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
              Quer dividir 2 sabores? Faça Meio a Meio!
            </h3>
            <p className="text-xs sm:text-sm text-red-100 max-w-xl font-medium">
              Válido para <strong>todos os tamanhos</strong> (Média, Grande e Família). Escolha os 2 sabores favoritos e adicione borda recheada ao seu gosto.
            </p>
          </div>

          <button
            onClick={() => {
              const defaultPizza = allPizzas[0] || catalog.products[0];
              setSelectedProduct(defaultPizza);
              setIsHalfAndHalfMode(true);
              setModalOpen(true);
            }}
            className="flex-shrink-0 px-8 py-4 bg-white hover:bg-stone-100 text-[#C5161D] font-black text-xs sm:text-sm uppercase tracking-widest rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer flex items-center gap-2 group relative z-10"
          >
            <Pizza size={18} className="text-[#C5161D] group-hover:rotate-12 transition-transform" />
            <span>Montar Pizza Meio a Meio</span>
          </button>
        </div>

        {/* ── FILTRO RÁPIDO DE CATEGORIAS (PILLS) ── */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 no-scrollbar">
          <button
            onClick={() => setActiveCategoryFilter("all")}
            className={`px-4 py-2 rounded-full text-xs font-black tracking-wider uppercase whitespace-nowrap transition-all cursor-pointer ${
              activeCategoryFilter === "all"
                ? "bg-[#C5161D] text-white shadow-md shadow-red-900/20"
                : "bg-stone-100 text-stone-600 hover:bg-stone-200"
            }`}
          >
            Todos os Itens
          </button>
          {catalog.categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategoryFilter(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-black tracking-wider uppercase whitespace-nowrap transition-all cursor-pointer ${
                activeCategoryFilter === cat.id
                  ? "bg-[#C5161D] text-white shadow-md shadow-red-900/20"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* ── LISTAGEM DAS CATEGORIAS & PRODUTOS ── */}
        <div className="space-y-16">
          {catalog.categories
            .filter((category) => activeCategoryFilter === "all" || category.id === activeCategoryFilter)
            .map((category) => {
              const categoryProducts = availableProducts.filter((product) => product.categoryId === category.id);
              if (categoryProducts.length === 0) return null;

              const isCategoryPaused = category.available === false;
              return (
                <div key={category.id} className="space-y-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${isCategoryPaused ? "bg-amber-500" : "bg-[#C5161D]"}`} />
                    <h3 className="text-xl md:text-2xl font-black text-stone-900 tracking-tight">{category.name}</h3>
                    {isCategoryPaused && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-700 text-xs font-black uppercase tracking-wider">
                        <PauseCircle size={13} />
                        Categoria Pausada
                      </span>
                    )}
                    <div className="h-0.5 flex-1 bg-gradient-to-r from-red-200 to-transparent" />
                  </div>

                  <div className="grid gap-4 grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {categoryProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onAddToCart={addToCart}
                        onOpenProduct={(prod) => {
                          setSelectedProduct(prod);
                          setIsHalfAndHalfMode(false);
                          setModalOpen(true);
                        }}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      {/* ── MODAL DE PRODUTO & CUSTOMIZAÇÃO MEIO A MEIO ── */}
      <ProductModal
        open={modalOpen}
        product={liveSelectedProduct}
        allPizzas={allPizzas}
        initialHalfAndHalf={isHalfAndHalfMode}
        onClose={() => {
          setModalOpen(false);
          setSelectedProduct(null);
          setIsHalfAndHalfMode(false);
        }}
        onAddToCart={addToCart}
      />

      {/* ── SEÇÃO: SOBRE NÓS ── */}
      <section
        id="sobre"
        className="bg-stone-50 py-20 border-y border-stone-200/80 relative overflow-hidden"
      >
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 border border-red-200 shadow-xs">
            <Sparkles size={14} className="text-[#C5161D]" />
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#C5161D]">
              Tradição e Sabor
            </span>
          </div>

          <h2 className="text-3xl md:text-5xl font-black text-stone-900 tracking-tight">
            {settings.aboutTitle}
          </h2>

          <div className="w-16 h-1 bg-gradient-to-r from-[#008C45] via-[#C5161D] to-[#008C45] rounded-full mx-auto" />

          <p className="mt-4 text-sm md:text-base text-stone-600 font-medium max-w-2xl mx-auto leading-relaxed whitespace-pre-line">
            {settings.aboutText}
          </p>

          {/* ── CARD DE LOCALIZAÇÃO & ATENDIMENTO (ITU - SP) ── */}
          <div className="w-full max-w-4xl mx-auto mt-10 p-5 sm:p-8 rounded-3xl bg-white border border-stone-200 shadow-xl text-left grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            
            {/* Coluna 1: Mapa e Rota */}
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative block rounded-2xl overflow-hidden border border-stone-200 shadow-md group hover:shadow-xl transition-all duration-300 cursor-pointer bg-stone-100"
            >
              <div className="w-full h-64 sm:h-72 bg-gradient-to-br from-stone-100 to-stone-200 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-red-100 border-2 border-red-500/30 flex items-center justify-center text-[#C5161D] mb-3 group-hover:scale-110 transition-transform">
                  <MapPin size={32} />
                </div>
                <h4 className="font-black text-base text-stone-900 leading-tight">
                  Bom Sabor restaurante
                </h4>
                <p className="text-xs text-stone-600 mt-1 max-w-xs font-semibold">
                  {addressString}
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#008C45] text-white text-[10px] font-black uppercase tracking-wider">
                  <Navigation size={12} />
                  <span>Ver rota no Google Maps</span>
                </span>
              </div>
            </a>

            {/* Coluna 2: Informações da Empresa */}
            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-black tracking-[0.2em] uppercase text-[#C5161D] bg-red-50 border border-red-200 px-2.5 py-1 rounded-full inline-block mb-1.5">
                  Endereço &amp; Delivery
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
                  Bom Sabor restaurante
                </h3>
              </div>

              {/* Endereço */}
              <div className="space-y-1 text-xs text-stone-600 font-medium">
                <div className="flex items-start gap-2">
                  <MapPin size={18} className="text-[#C5161D] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-stone-900 font-bold text-sm">
                      R. Cecília M. de Mattos, 819-881
                    </p>
                    <p className="text-stone-500">Jardim Sao Jose, Itu - SP</p>
                  </div>
                </div>
              </div>

              {/* Telefones de Contato do Cardápio */}
              <div className="space-y-1.5 pt-2 border-t border-stone-100">
                <p className="text-[11px] font-black uppercase tracking-wider text-stone-900">Telefones &amp; WhatsApp</p>
                <div className="space-y-1 text-xs text-stone-700">
                  <p className="flex items-center gap-2 font-bold">
                    <Phone size={14} className="text-[#008C45]" />
                    <span>(11) 4023-0789 / (11) 4022-3786</span>
                  </p>
                  <p className="flex items-center gap-2 font-bold text-[#008C45]">
                    <MessageCircle size={14} className="text-[#008C45]" />
                    <span>WhatsApp: (11) 97328-8608</span>
                  </p>
                </div>
              </div>

              {/* Horário de Atendimento */}
              <div className="space-y-1.5 pt-2 border-t border-stone-100">
                <p className="text-[11px] font-black uppercase tracking-wider text-stone-900">Atendimento</p>
                <div className="space-y-1 text-xs text-stone-600 font-medium">
                  <p className="flex items-center gap-2">
                    <Clock size={14} className="text-[#C5161D]" />
                    <span>Pizzas: Terça a Domingo a partir das 18h</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock size={14} className="text-[#008C45]" />
                    <span>Marmitex: Almoço de Segunda a Sábado</span>
                  </p>
                </div>
              </div>

              {/* Botões de Ação */}
              <div className="pt-3 flex flex-col sm:flex-row items-center gap-3">
                <a
                  href={settings.heroWhatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#008C45] hover:bg-[#007037] text-white font-black text-xs tracking-wider uppercase shadow-md transition-all duration-300 hover:scale-102 cursor-pointer"
                >
                  <MessageCircle size={16} />
                  <span>Pedir no WhatsApp</span>
                </a>

                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border-2 border-stone-200 hover:border-[#C5161D] hover:text-[#C5161D] text-stone-700 font-black text-xs tracking-wider uppercase transition-all duration-300 cursor-pointer"
                >
                  <Navigation size={14} />
                  <span>Como Chegar</span>
                </a>
              </div>

            </div>
          </div>

          {/* Fotos das Especialidades */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mt-10 select-none max-w-4xl mx-auto">
            {specialtyDishes.map((dish, i) => (
              <div
                key={i}
                className="group relative overflow-hidden rounded-2xl shadow-md border border-stone-200 bg-white aspect-square hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex items-center justify-center p-3"
              >
                <img
                  src={dish.img}
                  alt={dish.name}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-transparent to-transparent flex items-end p-3">
                  <span className="text-white font-black text-xs tracking-wider uppercase drop-shadow-md">
                    {dish.name}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BANNER MEIO (PARALLAX / DESTAQUE) ── */}
      <section
        className="relative overflow-hidden text-center min-h-[40vh] flex items-center bg-[#18181B]"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-red-950/60 via-stone-900/90 to-green-950/60" />

        <div className="relative z-10 max-w-4xl mx-auto px-6 py-20 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md">
            <ShieldCheck size={16} className="text-amber-400" />
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-300">
              Qualidade &amp; Tradição em Itu
            </span>
          </div>

          <h2 className="text-2xl md:text-4xl font-black tracking-wide text-white leading-snug uppercase drop-shadow-md">
            {settings.middleTitle}
          </h2>
          
          <p className="text-stone-300 text-sm md:text-base font-medium tracking-wide max-w-2xl mx-auto leading-relaxed drop-shadow-xs">
            {settings.middleSubtitle}
          </p>

          <div className="pt-4">
            <button 
              onClick={scrollToMenu}
              className="px-10 py-4 bg-gradient-to-r from-[#C5161D] to-[#9B1015] hover:from-[#9B1015] hover:to-[#C5161D] text-white font-black text-xs md:text-sm tracking-[0.25em] uppercase rounded-full shadow-xl shadow-red-950/40 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
            >
              {settings.middleButtonText}
            </button>
          </div>
        </div>
      </section>

      {/* ── SEÇÃO: CONTATO ── */}
      <section
        id="contato"
        className="text-white py-20 border-b border-black/10 relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #C5161D 0%, #B71C1C 60%, #18181B 100%)",
        }}
      >
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-start relative z-10">
          
          {/* Informações de Contato */}
          <div className="space-y-6">
            <div>
              <span className="text-[11px] font-black tracking-[0.25em] uppercase bg-white/20 px-3.5 py-1 rounded-full text-white inline-block mb-3">
                Fale Conosco
              </span>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">{settings.contactTitle}</h2>
              <p className="text-sm text-white/90 font-medium mt-2">{settings.contactSubtitle}</p>
            </div>

            <div className="space-y-4 text-sm font-semibold tracking-wide text-white">
              <div className="flex items-start gap-3.5 bg-black/20 p-3.5 rounded-xl backdrop-blur-xs border border-white/10">
                <Phone size={20} className="text-white mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-white/70 uppercase tracking-widest font-black">Telefones Fixos &amp; Pedidos</p>
                  <p className="text-base font-bold">(11) 4023-0789 / (11) 4022-3786</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 bg-black/20 p-3.5 rounded-xl backdrop-blur-xs border border-white/10">
                <MessageCircle size={20} className="text-green-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-white/70 uppercase tracking-widest font-black">WhatsApp Delivery</p>
                  <p className="text-base font-bold">(11) 97328-8608</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 bg-black/20 p-3.5 rounded-xl backdrop-blur-xs border border-white/10">
                <MapPin size={20} className="text-white mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-white/70 uppercase tracking-widest font-black">Endereço</p>
                  <p className="text-xs font-semibold leading-relaxed">{addressString}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 bg-black/20 p-3.5 rounded-xl backdrop-blur-xs border border-white/10">
                <Clock size={20} className="text-white mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-white/70 uppercase tracking-widest font-black">Horário de Atendimento</p>
                  <p className="text-xs font-semibold">Terça a Domingo: 18h às 23h30</p>
                  <p className="text-xs font-semibold">Almoço (Marmitex): 11h às 14h30</p>
                </div>
              </div>
            </div>
          </div>

          {/* Formulário de Contato Direto para o WhatsApp */}
          <form onSubmit={handleContactSubmit} className="space-y-4 bg-black/30 p-6 sm:p-8 rounded-3xl backdrop-blur-md border border-white/20 shadow-2xl">
            <h3 className="text-lg font-black text-white uppercase tracking-wider mb-2">Envie uma Mensagem</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-white tracking-wider uppercase">Seu Nome</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Carlos Silva"
                  className="w-full border border-white/30 focus:border-white focus:bg-white/15 bg-white/10 rounded-xl p-3 text-sm outline-none text-white placeholder:text-white/40 transition-all duration-300"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-white tracking-wider uppercase">E-mail</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seuemail@email.com"
                  className="w-full border border-white/30 focus:border-white focus:bg-white/15 bg-white/10 rounded-xl p-3 text-sm outline-none text-white placeholder:text-white/40 transition-all duration-300"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-white tracking-wider uppercase">Mensagem</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Como podemos te ajudar?"
                rows={3}
                className="w-full border border-white/30 focus:border-white focus:bg-white/15 bg-white/10 rounded-xl p-3 text-sm outline-none text-white placeholder:text-white/40 transition-all duration-300 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-white hover:bg-stone-100 text-[#C5161D] font-black text-xs sm:text-sm tracking-widest uppercase rounded-xl hover:scale-[1.02] active:scale-95 transition-all duration-300 shadow-lg cursor-pointer flex items-center justify-center gap-2"
            >
              <MessageCircle size={18} className="text-[#008C45]" />
              <span>ENVIAR NO WHATSAPP</span>
            </button>
          </form>
        </div>
      </section>

      {/* ── RODAPÉ ── */}
      <footer className="bg-[#18181B] text-white pt-16 pb-10 border-t-4 border-[#C5161D]">
        <div className="max-w-6xl mx-auto px-6">
          
          <div className="flex flex-col items-center text-center max-w-xl mx-auto space-y-4 pb-12 border-b border-white/15">
            <div className="flex items-center justify-center gap-3">
              <div className="w-14 h-14 rounded-full bg-white p-1 shadow-lg border-2 border-red-500/40 flex items-center justify-center">
                <img src={logoImg} alt="Bom Sabor restaurante" className="w-full h-full object-contain rounded-full" />
              </div>
              <div className="text-left">
                <h3 className="font-black text-2xl text-white tracking-tight leading-none">
                  Bom Sabor <span className="text-[#008C45]">restaurante</span>
                </h3>
                <p className="text-[10px] font-black text-red-400 tracking-[0.15em] uppercase mt-1">
                  PIZZARIA &amp; RESTAURANTE • ITU - SP
                </p>
              </div>
            </div>

            <p className="text-xs text-stone-400 leading-relaxed font-medium max-w-md">
              O autêntico sabor da pizza artesanal e refeições preparadas com carinho e tradição.
            </p>

            <p className="text-xs font-semibold text-stone-300">
              {addressString}
            </p>

            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 bg-white/5 py-1.5 px-3 rounded-lg border border-white/10 w-fit">
              <Heart size={14} className="text-red-500 fill-red-500" />
              Feito com carinho e tradição
            </div>
          </div>

          {/* Bottom Bar / Copyright */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="space-y-1">
              <p className="text-xs font-bold text-white tracking-wider">
                © 2026 Bom Sabor restaurante. Todos os direitos reservados.
              </p>
              <p className="text-[10px] text-stone-400 font-semibold">
                Sabor • Tradição • Qualidade • Itu - SP
              </p>
            </div>

            {/* Botão de Voltar ao Topo */}
            <button
              onClick={() => smoothScrollTo(0, { duration: 1300 })}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-[#C5161D] text-white text-xs font-black tracking-wider transition-all duration-300 cursor-pointer border border-white/10 hover:border-transparent hover:scale-105"
            >
              <span>Voltar ao Topo</span>
              <ChevronUp size={16} />
            </button>
          </div>

        </div>
      </footer>
    </div>
  );
}
