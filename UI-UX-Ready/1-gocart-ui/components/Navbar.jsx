'use client'
import { Search, ShoppingCart, UserIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

const Navbar = () => {

    const router = useRouter();

    const [search, setSearch] = useState('')
    const [showAuthModal, setShowAuthModal] = useState(false)
    const [user, setUser] = useState(null)
    const [emailInput, setEmailInput] = useState('demo@gocart.local')
    const cartCount = useSelector(state => state.cart.total)

    const handleSearch = (e) => {
        e.preventDefault()
        router.push(`/shop?search=${encodeURIComponent(search)}`)
    }

    const handleDemoLogin = (e) => {
        e.preventDefault()
        setUser({ name: emailInput.split('@')[0] || 'Demo User', email: emailInput })
        setShowAuthModal(false)
        toast.success('Signed in (UI Demo)')
    }

    return (
        <nav className="relative bg-white">
            <div className="mx-6">
                <div className="flex items-center justify-between max-w-7xl mx-auto py-4 transition-all">

                    <Link href="/" className="relative text-4xl font-semibold text-slate-700">
                        <span className="text-green-600">go</span>cart<span className="text-green-600 text-5xl leading-0">.</span>
                        <p className="absolute text-xs font-semibold -top-1 -right-8 px-3 p-0.5 rounded-full flex items-center gap-2 text-white bg-green-500">
                            plus
                        </p>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden sm:flex items-center gap-4 lg:gap-8 text-slate-600">
                        <Link href="/">Home</Link>
                        <Link href="/shop">Shop</Link>
                        <Link href="/orders">Orders</Link>
                        <Link href="/pricing">Pricing</Link>

                        <form onSubmit={handleSearch} className="hidden xl:flex items-center w-xs text-sm gap-2 bg-slate-100 px-4 py-3 rounded-full">
                            <Search size={18} className="text-slate-600" />
                            <input className="w-full bg-transparent outline-none placeholder-slate-600" type="text" placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} required />
                        </form>

                        <Link href="/cart" className="relative flex items-center gap-2 text-slate-600">
                            <ShoppingCart size={18} />
                            Cart
                            <span className="absolute -top-1 left-3 text-[8px] text-white bg-slate-600 size-3.5 rounded-full flex items-center justify-center">{cartCount}</span>
                        </Link>

                        <button
                            type="button"
                            onClick={() => setShowAuthModal(true)}
                            className="px-6 py-2 bg-indigo-500 hover:bg-indigo-600 transition text-white rounded-full flex items-center gap-2"
                        >
                            {user ? <><UserIcon size={16} /> {user.name}</> : 'Login'}
                        </button>

                    </div>

                    {/* Mobile User Button  */}
                    <div className="sm:hidden flex items-center gap-3">
                        <Link href="/cart" className="relative text-slate-600">
                            <ShoppingCart size={20} />
                            <span className="absolute -top-1 -right-2 text-[9px] text-white bg-slate-600 size-4 rounded-full flex items-center justify-center">{cartCount}</span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => setShowAuthModal(true)}
                            className="px-6 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-sm transition text-white rounded-full"
                        >
                            {user ? user.name : 'Login'}
                        </button>
                    </div>
                </div>
            </div>
            <hr className="border-gray-300" />

            {showAuthModal && (
                <div onClick={() => setShowAuthModal(false)} className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 relative space-y-4">
                        <button type="button" onClick={() => setShowAuthModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                            <XIcon size={20} />
                        </button>
                        <h3 className="text-xl font-semibold text-slate-800">
                            {user ? `Signed in as ${user.name}` : 'Demo Sign In & Portals'}
                        </h3>
                        {!user ? (
                            <form onSubmit={handleDemoLogin} className="space-y-3">
                                <input
                                    type="email"
                                    value={emailInput}
                                    onChange={(e) => setEmailInput(e.target.value)}
                                    placeholder="Email address"
                                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm outline-none"
                                    required
                                />
                                <button className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-sm font-medium transition">
                                    Sign In (Demo)
                                </button>
                            </form>
                        ) : (
                            <button
                                type="button"
                                onClick={() => { setUser(null); toast.success('Signed out'); }}
                                className="w-full py-2 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
                            >
                                Sign Out
                            </button>
                        )}
                        <div className="border-t border-slate-200 pt-3 space-y-2 text-sm">
                            <p className="text-xs font-medium text-slate-400 uppercase">Quick Dashboards</p>
                            <div className="grid grid-cols-2 gap-2">
                                <Link href="/store" onClick={() => setShowAuthModal(false)} className="text-center py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700">Seller Store</Link>
                                <Link href="/admin" onClick={() => setShowAuthModal(false)} className="text-center py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700">Admin Panel</Link>
                                <Link href="/create-store" onClick={() => setShowAuthModal(false)} className="text-center py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700">Create Store</Link>
                                <Link href="/orders" onClick={() => setShowAuthModal(false)} className="text-center py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700">My Orders</Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    )
}

export default Navbar
