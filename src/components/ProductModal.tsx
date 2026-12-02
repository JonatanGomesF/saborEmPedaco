import { useState, useEffect, useMemo } from "react";
import type { Product, ProductExtra } from "../data/products";
import type { Product as CartProduct } from "../context/CartContext";
import { getDefaultExtrasForProduct } from "../data/extras";
import { X, Plus, Minus, Check, ChevronRight, Pizza, Search, Sparkles } from "lucide-react";

type Props = {
  open: boolean;
  product: Product | null;
  allPizzas?: Product[];
  initialHalfAndHalf?: boolean;
  onClose: () => void;
  onAddToCart: (product: CartProduct) => void;
};

type PizzaSize = "media" | "grande" | "familia";

function getPizzaSizePrice(pizza: Product, size: PizzaSize): number {
  if (pizza.pizzaPrices && typeof pizza.pizzaPrices[size] === "number") {
    return pizza.pizzaPrices[size];
  }
  return pizza.promotionalPrice ?? pizza.price;
}

function calculateHalfAndHalfPrice(price1: number, price2: number): number {
  return Math.round(((price1 + price2) / 2) * 100) / 100;
}

export default function ProductModal({
  open,
  product,
  allPizzas = [],
  initialHalfAndHalf = false,
  onClose,
  onAddToCart,
}: Props) {
  if (!open || !product) return null;

  return (
    <ProductModalContent
      key={`${product.id}-${initialHalfAndHalf}`}
      product={product}
      allPizzas={allPizzas}
      initialHalfAndHalf={initialHalfAndHalf}
      onClose={onClose}
      onAddToCart={onAddToCart}
    />
  );
}

type ContentProps = {
  product: Product;
  allPizzas: Product[];
  initialHalfAndHalf: boolean;
  onClose: () => void;
  onAddToCart: (product: CartProduct) => void;
};

function ProductModalContent({
  product,
  allPizzas,
  initialHalfAndHalf,
  onClose,
  onAddToCart,
}: ContentProps) {
  const [quantity, setQuantity] = useState(1);
  const [observation, setObservation] = useState("");
  const [selectedExtras, setSelectedExtras] = useState<(string | number)[]>([]);
  const [visible, setVisible] = useState(false);

  // Estados específicos de Pizza
  const [pizzaSize, setPizzaSize] = useState<PizzaSize>("grande");
  const [isHalfAndHalf, setIsHalfAndHalf] = useState(initialHalfAndHalf);
  const [secondFlavor, setSecondFlavor] = useState<Product | null>(() => {
    if (initialHalfAndHalf && allPizzas.length > 0) {
      return allPizzas.find((p) => p.id !== product.id) ?? null;
    }
    return null;
  });
  const [secondFlavorSearch, setSecondFlavorSearch] = useState("");
  const [selectedCrust, setSelectedCrust] = useState<
    "nenhuma" | "catupiry" | "cheddar" | "catupiry-original"
  >("nenhuma");

  const isPizza = Boolean(
    product.isPizza ||
      product.pizzaPrices ||
      product.categoryId?.includes("pizza") ||
      product.categoryId === "promocoes"
  );

  const availableSecondFlavors = useMemo(() => {
    if (!isPizza) return [];
    const search = secondFlavorSearch.toLowerCase().trim();
    return allPizzas.filter((p) => {
      if (p.id === product.id) return false;
      if (!search) return true;
      return (
        p.name.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search)
      );
    });
  }, [allPizzas, product.id, isPizza, secondFlavorSearch]);

  const productExtras: ProductExtra[] = useMemo(() => {
    if (product.extras !== undefined) {
      return product.extras.filter((e) => e.available !== false);
    }
    return getDefaultExtrasForProduct(product.name).filter((e) => e.available !== false);
  }, [product]);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(rafId);
  }, []);

  function toggleExtra(id: string | number) {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const isAvailable = product.available !== false;

  // Cálculo de Preço Base
  let basePrice = product.promotionalPrice ?? product.price;
  let flavor1Price = basePrice;
  let flavor2Price = basePrice;

  if (isPizza) {
    flavor1Price = getPizzaSizePrice(product, pizzaSize);

    if (isHalfAndHalf && secondFlavor) {
      flavor2Price = getPizzaSizePrice(secondFlavor, pizzaSize);
      // Regra: soma os dois valores e divide por 2 para todos os tamanhos
      basePrice = calculateHalfAndHalfPrice(flavor1Price, flavor2Price);
    } else {
      basePrice = flavor1Price;
    }
  }

  // Preço de Borda Recheada
  let crustPrice = 0;
  let crustLabel = "";
  if (selectedCrust === "catupiry") {
    crustPrice = pizzaSize === "familia" ? 25.0 : 18.0;
    crustLabel = `Borda Catupiry (+ R$ ${crustPrice.toFixed(2)})`;
  } else if (selectedCrust === "cheddar") {
    crustPrice = pizzaSize === "familia" ? 25.0 : 18.0;
    crustLabel = `Borda Cheddar (+ R$ ${crustPrice.toFixed(2)})`;
  } else if (selectedCrust === "catupiry-original") {
    crustPrice = pizzaSize === "familia" ? 30.0 : 22.0;
    crustLabel = `Borda Catupiry Original (+ R$ ${crustPrice.toFixed(2)})`;
  }

  // Preço dos adicionais extras selecionados
  const extrasPrice = productExtras
    .filter((e) => selectedExtras.includes(e.id))
    .reduce((t, e) => t + Number(e.price || 0), 0);

  const finalUnitPrice = basePrice + crustPrice + extrasPrice;
  const finalPrice = finalUnitPrice * quantity;

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 250);
  };

  const handleAddToCart = () => {
    if (!isAvailable) return;

    if (isPizza && isHalfAndHalf && !secondFlavor) {
      alert("Por favor, selecione o 2º sabor da sua pizza meio a meio!");
      return;
    }

    window.dispatchEvent(
      new CustomEvent("add-to-cart-animation", {
        detail: { x: window.innerWidth / 2, y: window.innerHeight - 80, image: product.image },
      })
    );

    const sizeLabels: Record<PizzaSize, string> = {
      media: "Média (6 fatias)",
      grande: "Grande (8 fatias)",
      familia: "Família (12 fatias)",
    };

    const finalItemName =
      isPizza && isHalfAndHalf && secondFlavor
        ? `Pizza Meio a Meio: 1/2 ${product.name.replace(/^\d+\.\s*/, "")} + 1/2 ${secondFlavor.name.replace(/^\d+\.\s*/, "")}`
        : product.name;

    const observationParts = [
      isPizza && isHalfAndHalf && secondFlavor
        ? `Sabores: 1/2 ${product.name} | 1/2 ${secondFlavor.name}`
        : null,
      crustLabel ? crustLabel : null,
      observation.trim() ? observation.trim() : null,
    ].filter(Boolean);

    const chosenExtras = [
      ...(crustLabel
        ? [
            {
              id: `borda-${selectedCrust}`,
              name: crustLabel,
              price: crustPrice,
              category: "Bordas Recheadas",
            },
          ]
        : []),
      ...productExtras.filter((e) => selectedExtras.includes(e.id)),
    ];

    onAddToCart({
      ...product,
      id:
        isPizza && isHalfAndHalf && secondFlavor
          ? `meio-${product.id}-${secondFlavor.id}-${pizzaSize}-${Date.now()}`
          : isPizza
          ? `${product.id}-${pizzaSize}`
          : product.id,
      name: finalItemName,
      size: isPizza ? sizeLabels[pizzaSize] : product.size,
      quantity,
      observation: observationParts.join(" • "),
      extras: chosenExtras,
      price: finalUnitPrice,
      promotionalPrice: undefined,
    });

    handleClose();
  };

  return (
    <div
      className={`fixed inset-0 z-[999] flex items-end md:items-center justify-center p-0 md:p-6 transition-all duration-250 ${
        visible ? "bg-black/75 backdrop-blur-sm" : "bg-black/0 pointer-events-none"
      }`}
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-white w-full md:max-w-[560px] rounded-t-3xl md:rounded-3xl shadow-2xl overflow-hidden flex flex-col transition-all duration-300 max-h-[94vh] md:max-h-[90vh] ${
          visible
            ? "translate-y-0 opacity-100 md:scale-100"
            : "translate-y-8 opacity-0 md:scale-95"
        }`}
      >
        {/* ── Banner Superior / Imagem ── */}
        <div className="relative h-44 sm:h-52 flex-shrink-0 bg-stone-100 overflow-hidden flex items-center justify-center">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain p-4 bg-gradient-to-b from-stone-50 to-stone-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/20" />

          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 bg-black/45 hover:bg-black/70 text-white w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer backdrop-blur-sm shadow-md"
          >
            <X size={17} />
          </button>

          {/* Badges de Destaque */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            {isPizza ? (
              <span className="bg-[#008C45] text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-md flex items-center gap-1">
                <Pizza size={12} /> Pizza Artesanal
              </span>
            ) : (
              <span className="bg-black/60 backdrop-blur-sm text-white text-[10px] font-black px-3 py-1 rounded-full">
                {product.size}
              </span>
            )}

            {product.promotionActive && (
              <span className="bg-[#C5161D] text-white text-[10px] font-black px-3 py-1 rounded-full shadow-md">
                PROMOÇÃO
              </span>
            )}
          </div>
        </div>

        {/* ── Conteúdo Rolável ── */}
        <div className="flex-1 overflow-y-auto divide-y divide-stone-100">
          {/* Cabeçalho do Produto */}
          <div className="px-6 py-4 bg-white">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-stone-900 leading-snug">
                  {product.name}
                </h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-1 leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="text-right flex-shrink-0 pt-0.5">
                {product.promotionActive && basePrice < product.price ? (
                  <>
                    <p className="text-xs text-stone-400 line-through">
                      R$ {product.price.toFixed(2)}
                    </p>
                    <p className="text-xl font-black text-[#C5161D]">
                      R$ {basePrice.toFixed(2)}
                    </p>
                  </>
                ) : (
                  <p className="text-xl font-black text-stone-900">
                    R$ {basePrice.toFixed(2)}
                  </p>
                )}
                {isPizza && (
                  <span className="text-[10px] font-semibold text-stone-400 block mt-0.5">
                    Tamanho {pizzaSize.toUpperCase()}
                  </span>
                )}
              </div>
            </div>

            {!isAvailable && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-red-700 text-xs font-black uppercase tracking-wider">
                Esgotado no momento
              </div>
            )}
          </div>

          {/* ── SEÇÃO EXCLUSIVA DE PIZZA: TAMANHOS & MEIO A MEIO ── */}
          {isPizza && (
            <div className="px-6 py-4 bg-stone-50/50 space-y-4">
              {/* 1. SELETOR DE TAMANHO (MÉDIA, GRANDE, FAMÍLIA) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[11px] font-black uppercase tracking-[0.18em] text-stone-500">
                    1. Escolha o Tamanho
                  </h3>
                  <span className="text-[10px] text-stone-400 font-semibold">Obrigatório</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { key: "media", label: "Média", fatias: "6 fatias • 30cm" },
                      { key: "grande", label: "Grande", fatias: "8 fatias • 35cm" },
                      { key: "familia", label: "Família", fatias: "12 fatias • 45cm" },
                    ] as const
                  ).map((sizeOpt) => {
                    const isSelected = pizzaSize === sizeOpt.key;
                    const optFlavor1Price = getPizzaSizePrice(product, sizeOpt.key);
                    const optPrice =
                      isHalfAndHalf && secondFlavor
                        ? calculateHalfAndHalfPrice(
                            optFlavor1Price,
                            getPizzaSizePrice(secondFlavor, sizeOpt.key)
                          )
                        : optFlavor1Price;
                    return (
                      <button
                        key={sizeOpt.key}
                        type="button"
                        onClick={() => setPizzaSize(sizeOpt.key)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer relative flex flex-col justify-between ${
                          isSelected
                            ? "bg-white border-[#C5161D] shadow-md ring-2 ring-[#C5161D]/10"
                            : "bg-white/70 border-stone-200 hover:border-stone-300"
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#C5161D] flex items-center justify-center text-white">
                            <Check size={10} strokeWidth={3} />
                          </div>
                        )}
                        <div>
                          <p
                            className={`font-black text-sm ${
                              isSelected ? "text-[#C5161D]" : "text-stone-800"
                            }`}
                          >
                            {sizeOpt.label}
                          </p>
                          <p className="text-[10px] text-stone-400 mt-0.5 leading-tight">
                            {sizeOpt.fatias}
                          </p>
                        </div>
                        <p className="text-xs font-black text-stone-900 mt-2">
                          R$ {optPrice.toFixed(2)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. ESCOLHA DE TIPO: INTEIRA OU MEIO A MEIO */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[11px] font-black uppercase tracking-[0.18em] text-stone-500">
                    2. Sabores da Pizza
                  </h3>
                  <span className="text-[10px] font-bold text-[#008C45] bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                    Meio a Meio em todos os tamanhos
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsHalfAndHalf(false);
                      setSecondFlavor(null);
                    }}
                    className={`p-3 rounded-2xl border text-center transition-all cursor-pointer font-bold text-xs flex items-center justify-center gap-2 ${
                      !isHalfAndHalf
                        ? "bg-white border-[#C5161D] text-[#C5161D] shadow-sm ring-2 ring-[#C5161D]/10"
                        : "bg-white border-stone-200 text-stone-600 hover:bg-stone-50"
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-current" />
                    <span>Inteira (1 Sabor)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsHalfAndHalf(true);
                      if (!secondFlavor && allPizzas.length > 0) {
                        const other = allPizzas.find((p) => p.id !== product.id);
                        if (other) setSecondFlavor(other);
                      }
                    }}
                    className={`p-3 rounded-2xl border text-center transition-all cursor-pointer font-bold text-xs flex items-center justify-center gap-2 ${
                      isHalfAndHalf
                        ? "bg-white border-[#C5161D] text-[#C5161D] shadow-sm ring-2 ring-[#C5161D]/10"
                        : "bg-white border-stone-200 text-stone-600 hover:bg-stone-50"
                    }`}
                  >
                    <Pizza size={14} />
                    <span>Meio a Meio (2 Sabores)</span>
                  </button>
                </div>

                {/* Submenu de seleção do 2º Sabor */}
                {isHalfAndHalf && (
                  <div className="mt-3 p-4 bg-white rounded-2xl border border-orange-200/80 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-stone-800 flex items-center gap-1.5">
                        <Sparkles size={14} className="text-amber-500" />
                        <span>Escolha o 2º Sabor (1/2):</span>
                      </span>
                      {secondFlavor && (
                        <span className="text-[11px] font-black text-[#C5161D] bg-red-50 px-2.5 py-0.5 rounded-full">
                          {secondFlavor.name}
                        </span>
                      )}
                    </div>

                    {/* Barra de busca de sabores */}
                    <div className="relative">
                      <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                      />
                      <input
                        type="text"
                        value={secondFlavorSearch}
                        onChange={(e) => setSecondFlavorSearch(e.target.value)}
                        placeholder="Buscar sabor (ex: Calabresa, Marguerita, Frango...)"
                        className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs outline-none focus:border-[#C5161D] focus:bg-white transition-all"
                      />
                      {secondFlavorSearch && (
                        <button
                          type="button"
                          onClick={() => setSecondFlavorSearch("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </div>

                    {/* Lista rápida de sabores rolável */}
                    <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                      {availableSecondFlavors.length === 0 ? (
                        <p className="text-xs text-stone-400 py-3 text-center">
                          Nenhum sabor encontrado para "{secondFlavorSearch}"
                        </p>
                      ) : (
                        availableSecondFlavors.map((flavor) => {
                          const isSelected = secondFlavor?.id === flavor.id;
                          const flavorPrice = getPizzaSizePrice(flavor, pizzaSize);
                          const combinedHalfPrice = calculateHalfAndHalfPrice(
                            flavor1Price,
                            flavorPrice
                          );
                          return (
                            <button
                              key={flavor.id}
                              type="button"
                              onClick={() => setSecondFlavor(flavor)}
                              className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                                isSelected
                                  ? "bg-red-50/80 border-[#C5161D] text-[#C5161D] font-bold"
                                  : "bg-stone-50/60 border-stone-100 hover:bg-stone-100 text-stone-700 font-medium"
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <p className="text-xs leading-snug truncate">{flavor.name}</p>
                                <p className="text-[10px] text-stone-400 truncate mt-0.5">
                                  {flavor.description}
                                </p>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <span className="text-[11px] font-black text-stone-800 block">
                                  R$ {flavorPrice.toFixed(2)}
                                </span>
                                <span className="text-[9.5px] font-bold text-stone-500 block">
                                  Total: R$ {combinedHalfPrice.toFixed(2)}
                                </span>
                                {isSelected && (
                                  <span className="text-[9px] font-black text-[#C5161D] uppercase">
                                    Selecionado
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>

                    {/* Explicação da regra de preço no Meio a Meio */}
                    {secondFlavor && (
                      <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/60 text-[11px] text-amber-900 leading-relaxed flex items-start gap-2">
                        <span className="text-base leading-none">💡</span>
                        <div>
                          <p className="font-bold">
                            Cálculo Meio a Meio (
                            {pizzaSize === "media"
                              ? "Média"
                              : pizzaSize === "grande"
                              ? "Grande"
                              : "Família"}
                            ):
                          </p>
                          <p className="text-[10.5px] text-amber-800">
                            (R$ {flavor1Price.toFixed(2)} + R$ {flavor2Price.toFixed(2)}) ÷ 2 ={" "}
                            <strong className="text-stone-900">R$ {basePrice.toFixed(2)}</strong>.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 3. BORDAS RECHEADAS OPCIONAIS */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[11px] font-black uppercase tracking-[0.18em] text-stone-500">
                    3. Borda Recheada (Opcional)
                  </h3>
                  <span className="text-[10px] text-stone-400 font-semibold">Escolha 1</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { key: "nenhuma", label: "Massa Tradicional", price: 0 },
                      {
                        key: "catupiry",
                        label: "Borda Catupiry",
                        price: pizzaSize === "familia" ? 25.0 : 18.0,
                      },
                      {
                        key: "cheddar",
                        label: "Borda Cheddar",
                        price: pizzaSize === "familia" ? 25.0 : 18.0,
                      },
                      {
                        key: "catupiry-original",
                        label: "Borda Catupiry Original",
                        price: pizzaSize === "familia" ? 30.0 : 22.0,
                      },
                    ] as const
                  ).map((crustOpt) => {
                    const isSelected = selectedCrust === crustOpt.key;
                    return (
                      <button
                        key={crustOpt.key}
                        type="button"
                        onClick={() => setSelectedCrust(crustOpt.key)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? "bg-white border-[#008C45] ring-2 ring-[#008C45]/15 shadow-sm"
                            : "bg-white border-stone-200 hover:bg-stone-50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs font-black ${
                              isSelected ? "text-[#008C45]" : "text-stone-800"
                            }`}
                          >
                            {crustOpt.label}
                          </span>
                          {isSelected && (
                            <span className="w-4 h-4 rounded-full bg-[#008C45] flex items-center justify-center text-white">
                              <Check size={10} strokeWidth={3} />
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-bold text-stone-500 mt-1">
                          {crustOpt.price > 0
                            ? `+ R$ ${crustOpt.price.toFixed(2)}`
                            : "Sem custo extra"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── SEÇÃO DE ADICIONAIS EXTRAS (QUANDO HOUVER) ── */}
          {productExtras.length > 0 && (
            <div className="px-6 py-4 bg-white">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[11px] font-black text-stone-500 uppercase tracking-[0.18em]">
                  {isPizza ? "4. Adicionais Opcionais" : "Adicionais"}
                </h3>
                <span className="text-[10px] text-stone-400 font-semibold">Opcional</span>
              </div>

              <div className="space-y-2">
                {productExtras
                  .filter((extra) => !extra.name.toLowerCase().includes("borda"))
                  .map((extra) => {
                    const isChecked = selectedExtras.includes(extra.id);
                    return (
                      <label
                        key={extra.id}
                        onClick={() => toggleExtra(extra.id)}
                        className={`flex items-center justify-between rounded-xl p-3 cursor-pointer select-none transition-all duration-200 border ${
                          isChecked
                            ? "border-[#C5161D] bg-red-50/50"
                            : "border-stone-100 bg-stone-50/50 hover:border-stone-200"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-5 h-5 rounded-md flex items-center justify-center transition-all duration-200 shrink-0 ${
                              isChecked ? "bg-[#C5161D]" : "border border-stone-300 bg-white"
                            }`}
                          >
                            {isChecked && <Check size={12} className="text-white stroke-3" />}
                          </div>
                          <span className="text-xs font-semibold text-stone-800">{extra.name}</span>
                        </div>
                        <span
                          className={`text-xs font-bold ${
                            Number(extra.price) > 0 ? "text-green-700" : "text-stone-400"
                          }`}
                        >
                          {Number(extra.price) > 0
                            ? `+ R$ ${Number(extra.price).toFixed(2)}`
                            : "Grátis"}
                        </span>
                      </label>
                    );
                  })}
              </div>
            </div>
          )}

          {/* ── Observações ── */}
          <div className="px-6 py-4 bg-white">
            <h3 className="text-[11px] font-black text-stone-500 uppercase tracking-[0.18em] mb-2">
              Alguma observação?
            </h3>
            <textarea
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
              placeholder="Ex: sem cebola na metade de calabresa, massa bem crocante, caprichar no orégano..."
              className="w-full border border-stone-200 bg-stone-50 rounded-xl p-3 text-xs outline-none focus:border-[#C5161D] focus:ring-2 focus:ring-[#C5161D]/10 placeholder-stone-400 transition-all resize-none"
              rows={2}
            />
          </div>
        </div>

        {/* ── Rodapé Fixo (Quantidade e Botão de Adicionar) ── */}
        <div className="px-6 py-4 border-t border-stone-100 bg-white flex items-center gap-3 flex-shrink-0 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
          {/* Seletor de Quantidade */}
          <div className="flex items-center gap-2 bg-stone-100 rounded-xl p-1.5">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-8 h-8 rounded-lg hover:bg-white flex items-center justify-center transition-all text-stone-600 cursor-pointer active:scale-90"
            >
              <Minus size={14} />
            </button>
            <span className="text-sm font-black px-2 text-stone-800 min-w-[1.5rem] text-center">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-8 h-8 rounded-lg bg-[#C5161D] hover:bg-[#9B1015] flex items-center justify-center transition-all text-white cursor-pointer active:scale-90 shadow-xs"
            >
              <Plus size={14} />
            </button>
          </div>

          {/* Botão de Adicionar */}
          <button
            onClick={handleAddToCart}
            disabled={!isAvailable}
            className={`flex-1 py-3.5 px-5 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-between transition-all duration-300 ${
              isAvailable
                ? "bg-[#C5161D] hover:bg-[#9B1015] text-white shadow-lg shadow-red-900/20 hover:-translate-y-0.5 active:scale-98 cursor-pointer group"
                : "bg-stone-300 text-stone-500 cursor-not-allowed"
            }`}
          >
            <span>
              {isAvailable
                ? isPizza && isHalfAndHalf
                  ? "Adicionar Meio a Meio"
                  : "Adicionar ao carrinho"
                : "Item indisponível"}
            </span>

            {isAvailable && (
              <span className="flex items-center gap-1.5">
                <span className="opacity-60 text-xs">•</span>
                <span>R$ {finalPrice.toFixed(2)}</span>
                <ChevronRight
                  size={14}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
