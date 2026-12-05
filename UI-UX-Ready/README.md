# UI-UX Ready Projects (Standalone, Tanpa Backend)

Keempat folder di direktori ini sudah dibersihkan dari `node_modules`, `.next`, skrip backend/database/auth/CMS, dan siap untuk langsung di-**cut & paste** ke proyek Anda.

## Daftar Proyek

1. **`1-gocart-ui/`** — Multi-vendor Marketplace UI (Storefront + Seller Dashboard `/store` + Admin Panel `/admin`)
2. **`2-shopco-ui/`** — Fashion E-Commerce Storefront UI (Home, Filterable Shop, Product Detail, Cart + Checkout Modal)
3. **`3-nextmerce-ui/`** — Electronics/General Storefront UI (Grid/List Shop, QuickView, Wishlist, Cart Drawer, Checkout, Account, Blog)
4. **`4-yournextstore-ui/`** — Minimalist SaaS Storefront UI (Mock Catalog, `localStorage` Cart + Promo `WELCOME10`/`SAVE20`, Local AI Chat, Checkout, Blog)

## Cara Menjalankan Setelah Cut & Paste

Masuk ke salah satu folder proyek, lalu jalankan:

```bash
npm install
npm run dev
```

Atau build produksi (kompatibel dengan Cloudflare Pages/Workers, `images: { unoptimized: true }` sudah aktif):

```bash
npm run build
npm run start
```
