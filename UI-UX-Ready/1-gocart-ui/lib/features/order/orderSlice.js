import { createSlice } from '@reduxjs/toolkit'
import { orderDummyData } from '@/assets/assets'

const orderSlice = createSlice({
    name: 'order',
    initialState: {
        list: orderDummyData,
    },
    reducers: {
        addOrder: (state, action) => {
            state.list.unshift(action.payload)
        },
        updateOrderStatus: (state, action) => {
            const { orderId, status } = action.payload
            const target = state.list.find((o) => o.id === orderId)
            if (target) {
                target.status = status
            }
        },
    },
})

export const { addOrder, updateOrderStatus } = orderSlice.actions

export default orderSlice.reducer
