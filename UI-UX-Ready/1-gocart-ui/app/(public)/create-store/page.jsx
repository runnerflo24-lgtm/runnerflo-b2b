'use client'
import { assets, dummyUserData } from "@/assets/assets"
import { useState } from "react"
import Image from "next/image"
import toast from "react-hot-toast"
import { useDispatch } from "react-redux"
import { addStore } from "@/lib/features/store/storeSlice"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function CreateStore() {

    const dispatch = useDispatch()
    const router = useRouter()

    const [alreadySubmitted, setAlreadySubmitted] = useState(false)
    const [status, setStatus] = useState("")
    const [message, setMessage] = useState("")

    const [storeInfo, setStoreInfo] = useState({
        name: "",
        username: "",
        description: "",
        email: "",
        contact: "",
        address: "",
        image: ""
    })

    const onChangeHandler = (e) => {
        setStoreInfo({ ...storeInfo, [e.target.name]: e.target.value })
    }

    const onSubmitHandler = async (e) => {
        e.preventDefault()
        const newStore = {
            id: `store_${Date.now()}`,
            userId: dummyUserData.id,
            name: storeInfo.name,
            username: storeInfo.username.toLowerCase().replace(/\s+/g, ''),
            description: storeInfo.description,
            address: storeInfo.address,
            status: "pending",
            isActive: false,
            logo: storeInfo.image ? URL.createObjectURL(storeInfo.image) : assets.gs_logo,
            email: storeInfo.email,
            contact: storeInfo.contact,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            user: dummyUserData,
        }
        dispatch(addStore(newStore))
        setAlreadySubmitted(true)
        setStatus("pending")
        setMessage("Your store application has been submitted! An admin can approve it from the Admin Panel.")
        toast.success("Store application submitted!")
    }

    return (
        <>
            {!alreadySubmitted ? (
                <div className="mx-6 min-h-[70vh] my-16">
                    <form onSubmit={onSubmitHandler} className="max-w-7xl mx-auto flex flex-col items-start gap-3 text-slate-500">
                        <div>
                            <h1 className="text-3xl ">Add Your <span className="text-slate-800 font-medium">Store</span></h1>
                            <p className="max-w-lg">To become a seller on GoCart, submit your store details for review. Your store will be activated after admin verification.</p>
                        </div>

                        <label className="mt-10 cursor-pointer">
                            Store Logo
                            <Image src={storeInfo.image ? URL.createObjectURL(storeInfo.image) : assets.upload_area} className="rounded-lg mt-2 h-16 w-auto" alt="" width={150} height={100} />
                            <input type="file" accept="image/*" onChange={(e) => setStoreInfo({ ...storeInfo, image: e.target.files[0] })} hidden />
                        </label>

                        <p>Username</p>
                        <input name="username" onChange={onChangeHandler} value={storeInfo.username} type="text" placeholder="Enter your store username" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" required />

                        <p>Name</p>
                        <input name="name" onChange={onChangeHandler} value={storeInfo.name} type="text" placeholder="Enter your store name" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" required />

                        <p>Description</p>
                        <textarea name="description" onChange={onChangeHandler} value={storeInfo.description} rows={5} placeholder="Enter your store description" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded resize-none" required />

                        <p>Email</p>
                        <input name="email" onChange={onChangeHandler} value={storeInfo.email} type="email" placeholder="Enter your store email" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" required />

                        <p>Contact Number</p>
                        <input name="contact" onChange={onChangeHandler} value={storeInfo.contact} type="text" placeholder="Enter your store contact number" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" required />

                        <p>Address</p>
                        <textarea name="address" onChange={onChangeHandler} value={storeInfo.address} rows={5} placeholder="Enter your store address" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded resize-none" required />

                        <button className="bg-slate-800 text-white px-12 py-2 rounded mt-10 mb-40 active:scale-95 hover:bg-slate-900 transition ">Submit</button>
                    </form>
                </div>
            ) : (
                <div className="min-h-[80vh] flex flex-col items-center justify-center gap-6 px-4">
                    <p className="sm:text-2xl lg:text-3xl font-semibold text-slate-600 text-center max-w-2xl">{message}</p>
                    {status === "approved" ? (
                        <p className="text-slate-400">Approved! Opening seller dashboard...</p>
                    ) : (
                        <div className="flex flex-wrap gap-3">
                            <button
                                onClick={() => {
                                    setStatus("approved")
                                    setMessage("Store approved in UI demo!")
                                    setTimeout(() => router.push('/store'), 800)
                                }}
                                className="px-6 py-2.5 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition"
                            >
                                Simulate Approval & Open Store Dashboard
                            </button>
                            <Link href="/admin/approve" className="px-6 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-50 transition">
                                Review in Admin Panel
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </>
    )
}
