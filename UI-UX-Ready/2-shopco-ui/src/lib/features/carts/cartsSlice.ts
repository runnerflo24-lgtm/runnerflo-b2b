import { compareArrays } from "@/lib/utils";
import { Discount } from "@/types/product.types";
import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

const itemDiscountedUnitPrice = (data: CartItem): number => {
  if (data.discount.percentage > 0) {
    return Math.round(data.price - (data.price * data.discount.percentage) / 100);
  }
  if (data.discount.amount > 0) {
    return Math.round(data.price - data.discount.amount);
  }
  return data.price;
};

const recomputeTotals = (state: CartsState) => {
  if (!state.cart || state.cart.items.length === 0) {
    state.totalPrice = 0;
    state.adjustedTotalPrice = 0;
    return;
  }
  state.cart.totalQuantities = state.cart.items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
  state.totalPrice = state.cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  state.adjustedTotalPrice = state.cart.items.reduce(
    (sum, item) => sum + itemDiscountedUnitPrice(item) * item.quantity,
    0
  );
};

export type RemoveCartItem = {
  id: number;
  attributes: string[];
};

export type CartItem = {
  id: number;
  name: string;
  srcUrl: string;
  price: number;
  attributes: string[];
  discount: Discount;
  quantity: number;
};

export type Cart = {
  items: CartItem[];
  totalQuantities: number;
};

interface CartsState {
  cart: Cart | null;
  totalPrice: number;
  adjustedTotalPrice: number;
  action: "update" | "add" | "delete" | null;
}

const initialState: CartsState = {
  cart: null,
  totalPrice: 0,
  adjustedTotalPrice: 0,
  action: null,
};

export const cartsSlice = createSlice({
  name: "carts",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      if (state.cart === null) {
        state.cart = {
          items: [action.payload],
          totalQuantities: action.payload.quantity,
        };
        recomputeTotals(state);
        return;
      }

      const isItemInCart = state.cart.items.find(
        (item) =>
          action.payload.id === item.id &&
          compareArrays(action.payload.attributes, item.attributes)
      );

      if (isItemInCart) {
        state.cart.items = state.cart.items.map((eachCartItem) => {
          if (
            eachCartItem.id === action.payload.id &&
            compareArrays(eachCartItem.attributes, isItemInCart.attributes)
          ) {
            return {
              ...eachCartItem,
              quantity: action.payload.quantity + eachCartItem.quantity,
            };
          }
          return eachCartItem;
        });
      } else {
        state.cart.items.push(action.payload);
      }
      recomputeTotals(state);
    },
    removeCartItem: (state, action: PayloadAction<RemoveCartItem>) => {
      if (state.cart === null) return;

      state.cart.items = state.cart.items
        .map((eachCartItem) => {
          if (
            eachCartItem.id === action.payload.id &&
            compareArrays(eachCartItem.attributes, action.payload.attributes)
          ) {
            return { ...eachCartItem, quantity: eachCartItem.quantity - 1 };
          }
          return eachCartItem;
        })
        .filter((item) => item.quantity > 0);

      recomputeTotals(state);
    },
    remove: (
      state,
      action: PayloadAction<RemoveCartItem & { quantity: number }>
    ) => {
      if (!state.cart) return;

      state.cart.items = state.cart.items.filter(
        (pItem) =>
          !(
            pItem.id === action.payload.id &&
            compareArrays(pItem.attributes, action.payload.attributes)
          )
      );
      recomputeTotals(state);
    },
    clearCart: (state) => {
      state.cart = null;
      state.totalPrice = 0;
      state.adjustedTotalPrice = 0;
      state.action = null;
    },
  },
});

export const { addToCart, removeCartItem, remove, clearCart } =
  cartsSlice.actions;

export default cartsSlice.reducer;
