import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type PropsWithChildren
} from "react";

import type { CartLine, Product } from "../types";

const storageKey = "northstar-cart";

type CartAction =
  | { type: "add"; product: Product }
  | { type: "decrement"; productId: string }
  | { type: "remove"; productId: string }
  | { type: "clear" };

type CartContextValue = {
  lines: CartLine[];
  itemCount: number;
  subtotalCents: number;
  addToCart: (product: Product) => void;
  decrementLine: (productId: string) => void;
  removeLine: (productId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const readInitialState = (): CartLine[] => {
  if (typeof window === "undefined") {
    return [];
  }

  const rawValue = window.localStorage.getItem(storageKey);
  if (!rawValue) {
    return [];
  }

  try {
    return JSON.parse(rawValue) as CartLine[];
  } catch {
    return [];
  }
};

const cartReducer = (state: CartLine[], action: CartAction): CartLine[] => {
  switch (action.type) {
    case "add": {
      const existingLine = state.find((line) => line.product.id === action.product.id);
      if (!existingLine) {
        return [...state, { product: action.product, quantity: 1 }];
      }

      return state.map((line) =>
        line.product.id === action.product.id
          ? { ...line, quantity: line.quantity + 1 }
          : line
      );
    }
    case "decrement": {
      return state.flatMap((line) => {
        if (line.product.id !== action.productId) {
          return [line];
        }

        if (line.quantity === 1) {
          return [];
        }

        return [{ ...line, quantity: line.quantity - 1 }];
      });
    }
    case "remove":
      return state.filter((line) => line.product.id !== action.productId);
    case "clear":
      return [];
    default:
      return state;
  }
};

export const CartProvider = ({ children }: PropsWithChildren) => {
  const [lines, dispatch] = useReducer(cartReducer, undefined, readInitialState);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(lines));
  }, [lines]);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
    const subtotalCents = lines.reduce(
      (sum, line) => sum + line.product.priceCents * line.quantity,
      0
    );

    return {
      lines,
      itemCount,
      subtotalCents,
      addToCart: (product) => {
        dispatch({ type: "add", product });
      },
      decrementLine: (productId) => {
        dispatch({ type: "decrement", productId });
      },
      removeLine: (productId) => {
        dispatch({ type: "remove", productId });
      },
      clearCart: () => {
        dispatch({ type: "clear" });
      }
    };
  }, [lines]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = (): CartContextValue => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return context;
};

