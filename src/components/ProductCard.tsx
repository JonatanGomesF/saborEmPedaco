import { Plus, PauseCircle, Ban, Pizza, Sparkles } from "lucide-react";
import type { Product } from "../data/products";

type ProductCardProps = {
  product: Product;
  onAddToCart: (product: Product) => void;
  onOpenProduct: (product: Product) => void;
};

export default function ProductCard({ product, onAddToCart, onOpenProduct }: ProductCardProps) {
  const isAvailable = product.available !== false;
  const isPizza = Boolean(
    product.isPizza ||
    product.pizzaPrices ||
    product.categoryId?.includes("pizza") ||
    product.categoryId === "promocoes"
  );

  return (
    <article
      onClick={() => isAvailable && onOpenProduct(product)}
      className={`group relative bg-white rounded-3xl border border-stone-200/80 transition-all duration-300 overflow-hidden flex flex-col ${
        isAvailable
          ? "hover:border-red-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer"
          : "border-stone-200 shadow-xs bg-white/90 cursor-not-allowed grayscale-[0.35] opacity-80"
      }`}
    >
      {/* ── Imagem do Produto ── */}
      <div className="relative aspect-square sm:aspect-[4/3] overflow-hidden bg-stone-50 flex items-center justify-center p-3">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900/40 via-transparent to-transparent" />

        {/* Promo badge */}
        {product.promotionActive && (
          <div className="absolute top-3 left-3 bg-[#C5161D] text-white text-[9px] font-black px-2.5 py-1 rounded-full shadow-md z-10 flex items-center gap-1">
            <Sparkles size={10} /> PROMOÇÃO
          </div>
        )}

        {/* Pausado badge */}
        {!isAvailable && (
          <div className="absolute top-3 right-3 bg-red-600/95 backdrop-blur-xs text-white text-[9px] font-black px-2.5 py-1 rounded-full shadow-lg uppercase tracking-wider flex items-center gap-1 z-10">
            <PauseCircle size={11} />
            <span>Pausado</span>
          </div>
        )}

        {/* Tag Meio a Meio para Pizzas */}
        {isPizza && (
          <div className="absolute bottom-3 left-3 bg-[#008C45]/90 backdrop-blur-sm text-white text-[8.5px] font-black px-2.5 py-1 rounded-full shadow-xs flex items-center gap-1">
            <Pizza size={10} /> Meio a Meio
          </div>
        )}

        {!isPizza && product.size && (
          <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm text-white text-[9px] font-black px-2.5 py-1 rounded-full">
            {product.size}
          </div>
        )}
      </div>

      {/* ── Informações do Card ── */}
      <div className="flex-1 p-3.5 sm:p-4 flex flex-col justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-[15px] text-stone-900 leading-snug group-hover:text-[#C5161D] transition-colors duration-200">
            {product.name}
          </h3>
          <p className="text-stone-500 text-[11.5px] mt-1 leading-relaxed line-clamp-2">
            {product.description}
          </p>

          {/* Destaque de tamanhos disponíveis para pizzas */}
          {isPizza && (
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-stone-400 font-bold uppercase tracking-wider">
              <span>Média</span> • <span>Grande</span> • <span>Família</span>
            </div>
          )}
        </div>

        {/* Preço e Botão de Ação */}
        <div className="flex items-center justify-between pt-1 border-t border-stone-100">
          <div>
            {product.promotionActive ? (
              <div>
                <span className="text-[10px] text-stone-400 line-through block">
                  R$ {product.price.toFixed(2)}
                </span>
                <span className="text-base font-black text-[#C5161D]">
                  R$ {product.promotionalPrice?.toFixed(2)}
                </span>
              </div>
            ) : isPizza && product.pizzaPrices ? (
              <div>
                <span className="text-[10px] text-stone-400 block font-semibold">
                  A partir de
                </span>
                <span className="text-base font-black text-stone-900">
                  R$ {product.pizzaPrices.media.toFixed(2)}
                </span>
              </div>
            ) : (
              <span className="text-base font-black text-stone-900">
                R$ {product.price.toFixed(2)}
              </span>
            )}
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              if (!isAvailable) return;

              // Para pizzas, sempre abre o modal para permitir escolher tamanho e meio a meio
              if (isPizza) {
                onOpenProduct(product);
                return;
              }

              // Feedback visual no botão
              const btn = e.currentTarget;
              btn.classList.add("scale-75");
              setTimeout(() => btn.classList.remove("scale-75"), 180);

              const rect = btn.getBoundingClientRect();
              requestAnimationFrame(() => {
                window.dispatchEvent(
                  new CustomEvent("add-to-cart-animation", {
                    detail: {
                      x: rect.left + rect.width / 2,
                      y: rect.top + rect.height / 2,
                      image: product.image,
                    },
                  })
                );
              });

              onAddToCart(product);
            }}
            disabled={!isAvailable}
            title={
              !isAvailable
                ? "Item indisponível"
                : isPizza
                ? "Escolher tamanho e sabores"
                : "Adicionar ao carrinho"
            }
            className={`px-3 py-2 rounded-xl text-white font-black text-xs flex items-center justify-center gap-1 transition-all duration-150 shadow-sm ${
              isAvailable
                ? "bg-[#C5161D] hover:bg-[#9B1015] hover:shadow-md hover:-translate-y-0.5 cursor-pointer active:scale-95"
                : "bg-stone-300 text-stone-500 cursor-not-allowed"
            }`}
          >
            {isAvailable ? (
              isPizza ? (
                <>
                  <Pizza size={13} strokeWidth={2.5} />
                  <span>Montar</span>
                </>
              ) : (
                <>
                  <Plus size={14} strokeWidth={2.5} />
                  <span>Pedir</span>
                </>
              )
            ) : (
              <Ban size={14} strokeWidth={2.5} />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
