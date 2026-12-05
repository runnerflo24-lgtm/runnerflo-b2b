import { createSlice } from '@reduxjs/toolkit'
import { couponDummyData } from '@/assets/assets'

const couponSlice = createSlice({
    name: 'coupon',
    initialState: {
        list: couponDummyData,
    },
    reducers: {
        addCoupon: (state, action) => {
            state.list.unshift(action.payload)
        },
        deleteCoupon: (state, action) => {
            state.list = state.list.filter((c) => c.code !== action.payload)
        },
    },
})

export const { addCoupon, deleteCoupon } = couponSlice.actions

export default couponSlice.reducer
