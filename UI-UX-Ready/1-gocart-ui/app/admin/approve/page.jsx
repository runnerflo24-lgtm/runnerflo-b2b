'use client'
import StoreInfo from "@/components/admin/StoreInfo"
import toast from "react-hot-toast"
import { useDispatch, useSelector } from "react-redux"
import { updateStoreStatus } from "@/lib/features/store/storeSlice"

export default function AdminApprove() {

    const dispatch = useDispatch()
    const allStores = useSelector((state) => state.store.list)
    const stores = allStores.filter((s) => s.status === 'pending')
    const displayStores = stores.length > 0 ? stores : allStores

    const handleApprove = ({ storeId, status }) => {
        dispatch(updateStoreStatus({ storeId, status }))
        toast.success(`Store ${status}!`)
    }

    return (
        <div className="text-slate-500 mb-28">
            <h1 className="text-2xl">Approve <span className="text-slate-800 font-medium">Stores</span></h1>

            {displayStores.length ? (
                <div className="flex flex-col gap-4 mt-4">
                    {displayStores.map((store) => (
                        <div key={store.id} className="bg-white border rounded-lg shadow-sm p-6 flex max-md:flex-col gap-4 md:items-end max-w-4xl" >
                            <StoreInfo store={store} />
                            <div className="flex gap-3 pt-2 flex-wrap">
                                <button onClick={() => handleApprove({ storeId: store.id, status: 'approved' })} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm" >
                                    Approve
                                </button>
                                <button onClick={() => handleApprove({ storeId: store.id, status: 'rejected' })} className="px-4 py-2 bg-slate-500 text-white rounded hover:bg-slate-600 text-sm" >
                                    Reject
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex items-center justify-center h-80">
                    <h1 className="text-3xl text-slate-400 font-medium">No Application Pending</h1>
                </div>
            )}
        </div>
    )
}
