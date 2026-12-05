import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import ordersData from "@/components/Orders/ordersData";

export type OrderRecord = {
  orderId: string;
  createdAt: string;
  status: string;
  total: string;
  title: string;
};

const initialState: { items: OrderRecord[] } = {
  items: ordersData,
};

export const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    addOrder: (state, action: PayloadAction<OrderRecord>) => {
      state.items.unshift(action.payload);
    },
  },
});

export const { addOrder } = orderSlice.actions;
export default orderSlice.reducer;
