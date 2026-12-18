import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { toast } from "sonner";
import {
  CART_CREATE_MUTATION,
  CART_LINES_ADD_MUTATION,
  CART_LINES_REMOVE_MUTATION,
  CART_LINES_UPDATE_MUTATION,
  CART_QUERY,
  storefrontApiRequest,
  type Money,
  type ShopifyProduct,
} from "@/lib/shopify";

export interface CartItem {
  lineId: string | null;
  product: ShopifyProduct;
  variantId: string;
  variantTitle: string;
  price: Money;
  quantity: number;
  selectedOptions: Array<{ name: string; value: string }>;
}

interface CartStore {
  items: CartItem[];
  cartId: string | null;
  checkoutUrl: string | null;
  isLoading: boolean;
  isSyncing: boolean;
  isCartOpen: boolean;
  addItem: (item: Omit<CartItem, "lineId">) => Promise<void>;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  clearCart: () => void;
  syncCart: () => Promise<void>;
  getCheckoutUrl: () => string | null;
  setCartOpen: (open: boolean) => void;
}

type UserError = { field: string[] | null; message: string };
type CartLine = { node: { id: string; merchandise: { id: string } } };

function formatCheckoutUrl(checkoutUrl: string) {
  const url = new URL(checkoutUrl);
  url.searchParams.set("channel", "online_store");
  return url.toString();
}

function isCartNotFoundError(errors: UserError[]) {
  return errors.some((error) => {
    const message = error.message.toLowerCase();
    return message.includes("cart not found") || message.includes("does not exist");
  });
}

function throwUserErrors(errors: UserError[]) {
  if (errors.length) throw new Error(errors.map((error) => error.message).join(", "));
}

async function createShopifyCart(item: CartItem) {
  const response = await storefrontApiRequest<{
    cartCreate: {
      cart: { id: string; checkoutUrl: string; lines: { edges: CartLine[] } } | null;
      userErrors: UserError[];
    };
  }>(CART_CREATE_MUTATION, {
    input: { lines: [{ quantity: item.quantity, merchandiseId: item.variantId }] },
  });
  const payload = response?.data?.cartCreate;
  if (!payload) throw new Error("The cart could not be created. Please try again.");
  throwUserErrors(payload.userErrors);
  const cart = payload.cart;
  const lineId = cart?.lines.edges[0]?.node.id;
  if (!cart?.checkoutUrl || !lineId) throw new Error("Shopify did not return a checkout. Please try again.");
  return { cartId: cart.id, checkoutUrl: formatCheckoutUrl(cart.checkoutUrl), lineId };
}

async function addLineToShopifyCart(cartId: string, item: CartItem) {
  const response = await storefrontApiRequest<{
    cartLinesAdd: { cart: { lines: { edges: CartLine[] } } | null; userErrors: UserError[] };
  }>(CART_LINES_ADD_MUTATION, {
    cartId,
    lines: [{ quantity: item.quantity, merchandiseId: item.variantId }],
  });
  const payload = response?.data?.cartLinesAdd;
  if (!payload) throw new Error("The item could not be added. Please try again.");
  if (isCartNotFoundError(payload.userErrors)) return { cartNotFound: true as const };
  throwUserErrors(payload.userErrors);
  const line = payload.cart?.lines.edges.find((edge) => edge.node.merchandise.id === item.variantId);
  return { lineId: line?.node.id ?? null };
}

async function updateShopifyCartLine(cartId: string, lineId: string, quantity: number) {
  const response = await storefrontApiRequest<{ cartLinesUpdate: { userErrors: UserError[] } }>(
    CART_LINES_UPDATE_MUTATION,
    { cartId, lines: [{ id: lineId, quantity }] },
  );
  const errors = response?.data?.cartLinesUpdate.userErrors ?? [];
  if (isCartNotFoundError(errors)) return { cartNotFound: true as const };
  throwUserErrors(errors);
  return { cartNotFound: false as const };
}

async function removeLineFromShopifyCart(cartId: string, lineId: string) {
  const response = await storefrontApiRequest<{ cartLinesRemove: { userErrors: UserError[] } }>(
    CART_LINES_REMOVE_MUTATION,
    { cartId, lineIds: [lineId] },
  );
  const errors = response?.data?.cartLinesRemove.userErrors ?? [];
  if (isCartNotFoundError(errors)) return { cartNotFound: true as const };
  throwUserErrors(errors);
  return { cartNotFound: false as const };
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      cartId: null,
      checkoutUrl: null,
      isLoading: false,
      isSyncing: false,
      isCartOpen: false,

      addItem: async (item) => {
        if (!useCartStore.persist.hasHydrated()) await useCartStore.persist.rehydrate();
        const { items, cartId, clearCart } = get();
        const existingItem = items.find((entry) => entry.variantId === item.variantId);
        set({ isLoading: true });
        try {
          if (!cartId) {
            const result = await createShopifyCart({ ...item, lineId: null });
            set({
              cartId: result.cartId,
              checkoutUrl: result.checkoutUrl,
              items: [{ ...item, lineId: result.lineId }],
              isCartOpen: true,
            });
          } else if (existingItem) {
            if (!existingItem.lineId) throw new Error("This cart line needs to be refreshed.");
            const quantity = existingItem.quantity + item.quantity;
            const result = await updateShopifyCartLine(cartId, existingItem.lineId, quantity);
            if (result.cartNotFound) {
              clearCart();
              toast.error("Your previous cart expired. Please add the item again.");
              return;
            }
            set({
              items: get().items.map((entry) =>
                entry.variantId === item.variantId ? { ...entry, quantity } : entry,
              ),
              isCartOpen: true,
            });
          } else {
            const result = await addLineToShopifyCart(cartId, { ...item, lineId: null });
            if (result.cartNotFound) {
              clearCart();
              toast.error("Your previous cart expired. Please add the item again.");
              return;
            }
            set({
              items: [...get().items, { ...item, lineId: result.lineId }],
              isCartOpen: true,
            });
          }
        } catch (error) {
          toast.error("Couldn’t update your cart", {
            description: error instanceof Error ? error.message : "Please try again.",
          });
        } finally {
          set({ isLoading: false });
        }
      },

      updateQuantity: async (variantId, quantity) => {
        if (quantity <= 0) return get().removeItem(variantId);
        const { items, cartId, clearCart } = get();
        const item = items.find((entry) => entry.variantId === variantId);
        if (!item?.lineId || !cartId) return;
        set({ isLoading: true });
        try {
          const result = await updateShopifyCartLine(cartId, item.lineId, quantity);
          if (result.cartNotFound) {
            clearCart();
            return;
          }
          set({
            items: get().items.map((entry) =>
              entry.variantId === variantId ? { ...entry, quantity } : entry,
            ),
          });
        } catch (error) {
          toast.error("Couldn’t change the quantity", {
            description: error instanceof Error ? error.message : "Please try again.",
          });
        } finally {
          set({ isLoading: false });
        }
      },

      removeItem: async (variantId) => {
        const { items, cartId, clearCart } = get();
        const item = items.find((entry) => entry.variantId === variantId);
        if (!item?.lineId || !cartId) return;
        set({ isLoading: true });
        try {
          const result = await removeLineFromShopifyCart(cartId, item.lineId);
          if (result.cartNotFound) {
            clearCart();
            return;
          }
          const remaining = get().items.filter((entry) => entry.variantId !== variantId);
          if (remaining.length === 0) clearCart();
          else set({ items: remaining });
        } catch (error) {
          toast.error("Couldn’t remove that item", {
            description: error instanceof Error ? error.message : "Please try again.",
          });
        } finally {
          set({ isLoading: false });
        }
      },

      clearCart: () => set({ items: [], cartId: null, checkoutUrl: null }),
      getCheckoutUrl: () => get().checkoutUrl,
      setCartOpen: (isCartOpen) => set({ isCartOpen }),

      syncCart: async () => {
        const { cartId, isSyncing, clearCart } = get();
        if (!cartId || isSyncing) return;
        set({ isSyncing: true });
        try {
          const response = await storefrontApiRequest<{ cart: { id: string; totalQuantity: number } | null }>(
            CART_QUERY,
            { id: cartId },
          );
          if (!response) return;
          const cart = response.data?.cart;
          if (!cart || cart.totalQuantity === 0) clearCart();
        } catch (error) {
          console.error("Failed to sync the Shopify cart", error);
        } finally {
          set({ isSyncing: false });
        }
      },
    }),
    {
      name: "junubone-shopify-cart",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        items: state.items,
        cartId: state.cartId,
        checkoutUrl: state.checkoutUrl,
      }),
    },
  ),
);
