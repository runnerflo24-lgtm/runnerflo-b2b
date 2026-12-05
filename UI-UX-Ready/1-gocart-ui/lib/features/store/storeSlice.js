import { createSlice } from '@reduxjs/toolkit'
import { storesDummyData } from '@/assets/assets'

const storeSlice = createSlice({
    name: 'store',
    initialState: {
        list: storesDummyData,
    },
    reducers: {
        addStore: (state, action) => {
            state.list.unshift(action.payload)
        },
        toggleStoreActive: (state, action) => {
            const store = state.list.find((s) => s.id === action.payload)
            if (store) {
                store.isActive = !store.isActive
            }
        },
        updateStoreStatus: (state, action) => {
            const { storeId, status } = action.payload
            const store = state.list.find((s) => s.id === storeId)
            if (store) {
                store.status = status
                store.isActive = status === 'approved'
            }
        },
    },
})

export const { addStore, toggleStoreActive, updateStoreStatus } = storeSlice.actions

export default storeSlice.reducer
