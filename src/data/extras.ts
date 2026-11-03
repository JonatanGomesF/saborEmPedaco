import type { ProductExtra } from "./products";

export type { ProductExtra };

export const defaultPizzaExtras: ProductExtra[] = [
  {
    id: "borda-catupiry",
    name: "Borda Recheada: Catupiry",
    price: 18.0,
    category: "Bordas Recheadas",
    available: true,
  },
  {
    id: "borda-cheddar",
    name: "Borda Recheada: Cheddar",
    price: 18.0,
    category: "Bordas Recheadas",
    available: true,
  },
  {
    id: "borda-catupiry-original",
    name: "Borda Recheada: Catupiry Original",
    price: 22.0,
    category: "Bordas Recheadas",
    available: true,
  },
  {
    id: "acrescimo-catupiry-original",
    name: "Sugestão: Acréscimo Catupiry Original",
    price: 30.0,
    category: "Opcionais",
    available: true,
  },
  {
    id: "bacon-extra",
    name: "Bacon Extra Salpicado",
    price: 8.0,
    category: "Adicionais",
    available: true,
  },
  {
    id: "mussarela-extra",
    name: "Mussarela Extra",
    price: 10.0,
    category: "Adicionais",
    available: true,
  },
];

export const extras: ProductExtra[] = [...defaultPizzaExtras];

export function getDefaultExtrasForProduct(productNameOrCategory?: string): ProductExtra[] {
  const lower = (productNameOrCategory || "").toLowerCase();
  if (lower.includes("bebida") || lower.includes("coca") || lower.includes("guaran")) {
    return [];
  }
  if (lower.includes("marmit")) {
    return [
      { id: "ovo-frito", name: "Ovo Frito Extra", price: 3.5, category: "Adicionais", available: true },
      { id: "farofa-extra", name: "Farofa Caseira Extra", price: 4.0, category: "Adicionais", available: true },
      { id: "feijao-extra", name: "Concha de Feijão Extra", price: 4.5, category: "Adicionais", available: true },
    ];
  }
  return defaultPizzaExtras;
}
