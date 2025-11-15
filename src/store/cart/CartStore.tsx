import { create } from "zustand";
import { persist } from "zustand/middleware";

// ===============================
// INTERFACES Y TIPOS
// ===============================

// Estructura de cada producto en el carrito
// Se inspira en tu modelo `Product` y `SaleDetail`
export interface CartItem {
  id: string; // Corresponde al `product.id`
  name: string; // Nombre del producto
  barcode?: string; // Código de barras opcional
  salePrice: number; // Precio de venta (corresponde a salePrice en PriceHistory)
  quantity: number; // Cantidad en el carrito
  subtotal: number; // price * quantity
  stock?: number; // Stock disponible (opcional, para mostrar en UI)
}

// Estado global del carrito y sus acciones
interface CartState {
  cart: CartItem[]; // Lista de productos agregados al carrito
  discountType: "percent" | "amount";
  discountValue: number;
  // Identificador de la venta y fecha
  saleId?: string;
  saleDate?: Date;
  setSaleInfo: (id: string, date: Date) => void;
  clearSaleInfo: () => void;
  // Métodos de manipulación del carrito:
  addToCart: (product: Omit<CartItem, "quantity" | "subtotal">) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  clearAll: () => void; // ✅ Nuevo método para limpiar todo

  // Nuevo método para actualizar el descuento
  setDiscount: (type: "percent" | "amount", value: number) => void;

  // Métodos de cálculo:
  getSubtotal: () => number;
  getTotal: (
    discountType?: "percent" | "amount",
    discountValue?: number
  ) => number;

  // ✅ Nuevo método: obtener el monto exacto del descuento
  getDiscountAmount: (
    discountType?: "percent" | "amount",
    discountValue?: number
  ) => number;
}

// ===============================
// CREACIÓN DEL STORE (con persistencia)
// ===============================

// `persist` hace que el carrito se guarde en `localStorage` automáticamente
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      // Estado inicial: carrito vacío
      cart: [],
      discountType: "amount",
      discountValue: 0,
      // Metodos para manejar la venta actual
      saleId: undefined,
      saleDate: undefined,
      setSaleInfo: (id, date) => set({ saleId: id, saleDate: date }),
      clearSaleInfo: () => set({ saleId: undefined, saleDate: undefined }),
      // ----------------------------------
      // Agregar un producto al carrito
      // ----------------------------------
      addToCart: (product) =>
        set((state) => {
          // Buscar si ya existe el producto en el carrito
          const existing = state.cart.find((item) => item.id === product.id);

          if (existing) {
            // Si ya está, aumentar la cantidad
            return {
              cart: state.cart.map((item) =>
                item.id === product.id
                  ? {
                      ...item,
                      quantity: item.quantity + 1,
                      subtotal: (item.quantity + 1) * item.salePrice,
                    }
                  : item
              ),
            };
          }

          // Si no existe, agregarlo con cantidad 1
          return {
            cart: [
              ...state.cart,
              {
                ...product,
                quantity: 1,
                subtotal: product.salePrice,
              },
            ],
          };
        }),

      // ----------------------------------
      // Eliminar un producto del carrito
      // ----------------------------------
      removeFromCart: (id) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.id !== id),
        })),

      // ----------------------------------
      // Actualizar la cantidad de un producto
      // ----------------------------------
      updateQuantity: (id, quantity) =>
        set((state) => ({
          cart: state.cart.map((item) =>
            item.id === id
              ? { ...item, quantity, subtotal: item.salePrice * quantity }
              : item
          ),
        })),

      // ----------------------------------
      // Vaciar completamente el carrito
      // ----------------------------------
      clearCart: () => set({ cart: [] }),

      // ----------------------------------
      // Actualizar el tipo y valor del descuento
      // ----------------------------------
      setDiscount: (type, value) =>
        set({ discountType: type, discountValue: value }),

      // ----------------------------------
      // Calcular el subtotal (sin descuento)
      // ----------------------------------
      getSubtotal: () =>
        get().cart.reduce((acc, item) => acc + item.subtotal, 0),

      // ----------------------------------
      // Calcular el total con descuento
      // ----------------------------------
      getTotal: (discountType, discountValue) => {
        const subtotal = get().getSubtotal();

        // Si no hay descuento, devolver subtotal
        if (!discountType || !discountValue) return subtotal;

        // Descuento porcentual (%)
        if (discountType === "percent")
          return Math.max(0, subtotal - subtotal * (discountValue / 100));

        // Descuento fijo en monto ($)
        if (discountType === "amount")
          return Math.max(0, subtotal - discountValue);

        return subtotal;
      },

      // ----------------------------------
      // ✅ Calcular el monto exacto del descuento en dinero
      // ----------------------------------
      getDiscountAmount: (discountType, discountValue) => {
        const subtotal = get().getSubtotal();

        // Si no hay descuento, devolver 0
        if (!discountType || !discountValue) return 0;

        // Descuento porcentual (%)
        if (discountType === "percent") return subtotal * (discountValue / 100);

        // Descuento fijo en monto ($)
        if (discountType === "amount")
          return discountValue > subtotal ? subtotal : discountValue;

        return 0;
      },
      // ✅ Nuevo método: limpiar TODO
      clearAll: () =>
        set({
          cart: [],
          discountType: "amount",
          discountValue: 0,
          saleId: undefined,
          saleDate: undefined,
        }),
    }),

    {
      // Nombre de la clave de almacenamiento local
      // (se puede ver en el localStorage del navegador)

      name: "cart-storage",
    }
  )
);
