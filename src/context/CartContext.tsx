import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

export type Product = {
  id: number | string;
  name: string;
  description: string;
  price: number;
  size: string;
  image: string;

  quantity?: number;
  observation?: string;

  extras?: {
    id: number | string;
    name: string;
    price: number;
    category?: string;
  }[];

  promotionalPrice?: number;
  promotionActive?: boolean;
};

export type CartItem = Product & {
  quantity: number;
};

type CartContextType = {
  cartItems: CartItem[];
  addToCart: (product: any) => void;
  removeFromCart: (id: number | string) => void;
  increaseQuantity: (id: number | string) => void;
  decreaseQuantity: (id: number | string) => void;
  clearCart: () => void;
  totalPrice: number;
  totalItems: number;
};

const CartContext = createContext<CartContextType | null>(null);

type ProviderProps = {
  children: ReactNode;
};

const CART_STORAGE_KEY = "bomsabor-cart";

export function CartProvider({ children }: ProviderProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Carrega do LocalStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      }
    } catch {
      // ignore
    }
  }, []);

  // Salva no LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  const addToCart = (product: Product) => {
    setCartItems((currentItems) => {
      const serializeExtras = (exts?: { id: number | string }[]) =>
        (exts || []).map((e) => String(e.id)).sort().join(",");

      const existingItem = currentItems.find(
        (item) =>
          item.id === product.id &&
          item.size === product.size &&
          (item.observation || "") === (product.observation || "") &&
          serializeExtras(item.extras) === serializeExtras(product.extras)
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item === existingItem
            ? {
                ...item,
                quantity: item.quantity + (product.quantity || 1),
              }
            : item
        );
      }

      return [
        ...currentItems,
        {
          ...product,
          price:
            product.promotionActive && product.promotionalPrice !== undefined
              ? product.promotionalPrice
              : product.price,
          quantity: product.quantity || 1,
        },
      ];
    });
  };

  const removeFromCart = (id: number | string) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => String(item.id) !== String(id))
    );
  };

  const increaseQuantity = (id: number | string) => {
    setCartItems((currentItems) =>
      currentItems.map((item) =>
        String(item.id) === String(id)
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item
      )
    );
  };

  const decreaseQuantity = (id: number | string) => {
    setCartItems((currentItems) =>
      currentItems
        .map((item) =>
          String(item.id) === String(id)
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const totalPrice = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  const totalItems = cartItems.reduce(
    (acc, item) => acc + item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
        totalPrice,
        totalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart deve ser usado dentro de CartProvider"
    );
  }

  return context;
}
