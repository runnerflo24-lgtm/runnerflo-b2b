import gs_logo from "./gs_logo.jpg"
import happy_store from "./happy_store.webp"
import upload_area from "./upload_area.svg"
import { ClockFadingIcon, HeadsetIcon, SendIcon } from "lucide-react";
import profile_pic1 from "./profile_pic1.jpg"
import profile_pic2 from "./profile_pic2.jpg"
import profile_pic3 from "./profile_pic3.jpg"

const cjImg = (src) => ({ src, width: 800, height: 800 });

const hero_model_img = cjImg("https://cf.cjdropshipping.com/20200708/1428098650339.png");
const hero_product_img1 = cjImg("https://cf.cjdropshipping.com/1620095706598.jpg");
const hero_product_img2 = cjImg("https://cf.cjdropshipping.com/15665760/220738497525.jpg");

const product_img1 = cjImg("https://cf.cjdropshipping.com/1620095706598.jpg");
const product_img2 = cjImg("https://cf.cjdropshipping.com/20180914/1287587721970.png");
const product_img3 = cjImg("https://cf.cjdropshipping.com/1618657006096.png");
const product_img4 = cjImg("https://cf.cjdropshipping.com/20200708/1428098650339.png");
const product_img5 = cjImg("https://cf.cjdropshipping.com/20200806/1084144593179.jpg");
const product_img6 = cjImg("https://cf.cjdropshipping.com/15665760/220738497525.jpg");
const product_img7 = cjImg("https://cf.cjdropshipping.com/1620381184111.jpg");
const product_img8 = cjImg("https://cf.cjdropshipping.com/1618371839936.jpg");
const product_img9 = cjImg("https://cf.cjdropshipping.com/f03d5ba5-9e08-4680-9db3-f196695cdd54.jpg");
const product_img10 = cjImg("https://cf.cjdropshipping.com/bda12b87-a99a-4cf1-ac78-42eb98aaf5c5.jpg");
const product_img11 = cjImg("https://oss-cf.cjdropshipping.com/product/2025/04/23/05/6885b4fa-7bc0-4279-a0ff-6219b03579db.jpg");
const product_img12 = cjImg("https://cf.cjdropshipping.com/0a73c385-e3b7-4e12-932e-c25e9915d477.jpg");

export const assets = {
    upload_area, hero_model_img,
    hero_product_img1, hero_product_img2, gs_logo,
    product_img1, product_img2, product_img3, product_img4, product_img5, product_img6,
    product_img7, product_img8, product_img9, product_img10, product_img11, product_img12,
}

export const categories = ["Watches", "Audio & TWS", "Speakers", "Home Lighting", "Bags & Travel", "Sneakers"];

export const dummyRatingsData = [
    { id: "rat_1", rating: 4.9, review: "Fast fulfillment directly from Runnerflo Warehouse! The Full Circle Smart Watch tracks sleep accurately and the retail margin is fantastic.", user: { name: 'Rizky Pratama', image: profile_pic1 }, productId: "1389408850003759104", createdAt: '2026-04-02T10:15:00.000Z', updatedAt: '2026-04-02T10:15:00.000Z', product: { name: 'Full Circle Sleep Monitoring Watch', category: 'Watches', id: '1389408850003759104' } },
    { id: "rat_2", rating: 5.0, review: "TUNE120TWS wireless headphones arrived in protective Runnerflo packaging. Clean sound and instant Bluetooth pairing.", user: { name: 'Nadia Kusuma', image: profile_pic2 }, productId: "8C71A3D7-AC03-4F07-A9A4-25DABE1562A3", createdAt: '2026-04-03T11:20:00.000Z', updatedAt: '2026-04-03T11:20:00.000Z', product: { name: 'TUNE120TWS Wireless Headphones', category: 'Audio & TWS', id: '8C71A3D7-AC03-4F07-A9A4-25DABE1562A3' } },
    { id: "rat_3", rating: 4.8, review: "The transparent magnetic Bluetooth speaker looks awesome on a desk and sells out quickly in our curated Runnerflo storefront.", user: { name: 'Budi Santoso', image: profile_pic3 }, productId: "D9AF4BA2-ABEF-44C1-AB07-57D926383FE0", createdAt: '2026-04-05T09:10:00.000Z', updatedAt: '2026-04-05T09:10:00.000Z', product: { name: 'Magnetic Transparent Bluetooth Speaker', category: 'Speakers', id: 'D9AF4BA2-ABEF-44C1-AB07-57D926383FE0' } },
    { id: "rat_4", rating: 4.9, review: "Mechanical Business Watch has sturdy steel finishing and great presentation. Customers love the accessible luxury pricing.", user: { name: 'Clara Wijaya', image: profile_pic1 }, productId: "5464826D-1727-40E3-BB43-45CB9A97F5B0", createdAt: '2026-04-06T14:40:00.000Z', updatedAt: '2026-04-06T14:40:00.000Z', product: { name: 'Mechanical Business Casual Watch', category: 'Watches', id: '5464826D-1727-40E3-BB43-45CB9A97F5B0' } },
    { id: "rat_5", rating: 4.7, review: "Retro wood hanging table lamp brings warm ambiance to any studio or bedroom. Easy plug-and-play setup.", user: { name: 'Dimas Putra', image: profile_pic2 }, productId: "1408594894716538880", createdAt: '2026-04-07T16:05:00.000Z', updatedAt: '2026-04-07T16:05:00.000Z', product: { name: 'Retro Wood Table Lamp', category: 'Home Lighting', id: '1408594894716538880' } },
    { id: "rat_6", rating: 5.0, review: "61-key digital electronic piano arrived intact and works smoothly right out of the box. Great warehouse fulfillment speed.", user: { name: 'Sinta Permata', image: profile_pic3 }, productId: "2128784393778724865", createdAt: '2026-04-08T08:30:00.000Z', updatedAt: '2026-04-08T08:30:00.000Z', product: { name: '61 Keys Digital Music Piano', category: 'Audio & TWS', id: '2128784393778724865' } },
];

export const dummyStoreData = {
    id: "runnerflo_warehouse_01",
    userId: "partner_runnerflo_01",
    name: "Runnerflo Global Store",
    description: "Verified multi-category e-commerce storefront powered by Runnerflo Warehouse & CJ Global Fulfillment. Direct factory pricing, real-time stock sync, and automated AI customer concierge.",
    username: "runnerflo-store",
    address: "Runnerflo Fulfillment Hub, Tower A Suite 12, Jakarta & Global CJ Hubs",
    status: "approved",
    isActive: true,
    logo: happy_store,
    email: "merchants@runnerflo.io",
    contact: "+62 811 900 8821",
    createdAt: "2026-01-15T09:00:00.000Z",
    updatedAt: "2026-04-10T09:00:00.000Z",
    user: {
        id: "partner_runnerflo_01",
        name: "Runnerflo Merchant Hub",
        email: "merchants@runnerflo.io",
        image: gs_logo,
    }
};

export const productDummyData = [
    {
        id: "1389408850003759104",
        sku: "CJZN1161802",
        name: "Full Circle Sleep Monitoring Smart Watch",
        description: "Full circle IPS display smart watch with sedentary reminder, 24/7 sleep monitoring, multi-sport tracking, and long-lasting rechargeable battery.",
        mrp: 24.90,
        price: 17.10,
        wholesalePrice: 6.84,
        images: [product_img1, product_img2, product_img3],
        category: "Watches",
        storeId: "runnerflo_warehouse_01",
        inStock: true,
        store: dummyStoreData,
        rating: dummyRatingsData,
        createdAt: '2026-04-01T10:00:00.000Z',
        updatedAt: '2026-04-10T10:00:00.000Z',
    },
    {
        id: "5464826D-1727-40E3-BB43-45CB9A97F5B0",
        sku: "CJWWNSBJ00180",
        name: "Mechanical Business Casual Watch",
        description: "Automatic mechanical men's wristwatch featuring stainless steel casing, luminous dial markers, and sapphire-coated mineral glass for executive everyday wear.",
        mrp: 119.00,
        price: 94.90,
        wholesalePrice: 37.96,
        images: [product_img2],
        storeId: "runnerflo_warehouse_01",
        inStock: true,
        store: dummyStoreData,
        category: "Watches",
        rating: dummyRatingsData,
        createdAt: '2026-04-01T10:00:00.000Z',
        updatedAt: '2026-04-10T10:00:00.000Z',
    },
    {
        id: "1383333247412473856",
        sku: "CJJT1148421",
        name: "Automatic Square Hollow Mechanical Watch",
        description: "Skeletonized square dial automatic timepiece blending exposed mechanical gear craftsmanship with breathable strap comfort.",
        mrp: 45.00,
        price: 34.25,
        wholesalePrice: 13.70,
        images: [product_img3],
        storeId: "runnerflo_warehouse_01",
        inStock: true,
        store: dummyStoreData,
        category: "Watches",
        rating: dummyRatingsData,
        createdAt: '2026-04-01T10:00:00.000Z',
        updatedAt: '2026-04-10T10:00:00.000Z',
    },
    {
        id: "8C71A3D7-AC03-4F07-A9A4-25DABE1562A3",
        sku: "CJYDEJYY00559",
        name: "TUNE120TWS Wireless Music Headphones",
        description: "True wireless stereo earbuds with pocket charging case, rich bass drivers, and touch playback controls for commuting and daily workouts.",
        mrp: 29.90,
        price: 21.75,
        wholesalePrice: 8.70,
        images: [product_img4],
        storeId: "runnerflo_warehouse_01",
        inStock: true,
        store: dummyStoreData,
        category: "Audio & TWS",
        rating: dummyRatingsData,
        createdAt: '2026-04-01T10:00:00.000Z',
        updatedAt: '2026-04-10T10:00:00.000Z',
    },
    {
        id: "C18AA15C-2E06-4067-9FB1-A06C97D78ACF",
        sku: "CJYDEJTX00221",
        name: "LED Flashing Cat Ear Wireless Headphones",
        description: "Foldable glowing cat-ear Bluetooth headset with cushioned over-ear pads, RGB earcups, and built-in microphone for streaming and gaming.",
        mrp: 39.90,
        price: 30.05,
        wholesalePrice: 12.02,
        images: [product_img5],
        storeId: "runnerflo_warehouse_01",
        inStock: true,
        store: dummyStoreData,
        category: "Audio & TWS",
        rating: dummyRatingsData,
        createdAt: '2026-04-01T10:00:00.000Z',
        updatedAt: '2026-04-10T10:00:00.000Z',
    },
    {
        id: "D9AF4BA2-ABEF-44C1-AB07-57D926383FE0",
        sku: "CJJT2605825",
        name: "Bluetooth Magnetic Transparent Speaker",
        description: "Transparent acoustic housing with magnetic base, full-range driver, and stereo pairing capability for modern workspaces.",
        mrp: 21.00,
        price: 14.50,
        wholesalePrice: 5.80,
        images: [product_img6],
        storeId: "runnerflo_warehouse_01",
        inStock: true,
        store: dummyStoreData,
        category: "Speakers",
        rating: dummyRatingsData,
        createdAt: '2026-04-01T10:00:00.000Z',
        updatedAt: '2026-04-10T10:00:00.000Z',
    },
    {
        id: "1390606142656352256",
        sku: "CJJT1163795",
        name: "Retro Mini Portable Bluetooth Speaker",
        description: "Vintage-inspired compact wireless speaker delivering crisp acoustics, USB-C fast charging, and pocket-friendly carry strap.",
        mrp: 42.00,
        price: 32.60,
        wholesalePrice: 13.04,
        images: [product_img7],
        storeId: "runnerflo_warehouse_01",
        inStock: true,
        store: dummyStoreData,
        category: "Speakers",
        rating: dummyRatingsData,
        createdAt: '2026-04-01T10:00:00.000Z',
        updatedAt: '2026-04-10T10:00:00.000Z',
    },
    {
        id: "1382188012183621632",
        sku: "CJJT1144156",
        name: "Hamburg TWS Macaron Mini Speaker",
        description: "Pastel macaron portable TWS speaker with 360-degree acoustic diffusion and ultra-lightweight travel silhouette.",
        mrp: 19.50,
        price: 13.20,
        wholesalePrice: 5.28,
        images: [product_img8],
        storeId: "runnerflo_warehouse_01",
        inStock: true,
        store: dummyStoreData,
        category: "Speakers",
        rating: dummyRatingsData,
        createdAt: '2026-04-01T10:00:00.000Z',
        updatedAt: '2026-04-10T10:00:00.000Z',
    },
    {
        id: "1408594894716538880",
        sku: "CJJT1230268",
        name: "Retro Wood Hanging Table Lamp",
        description: "Warm timber pedestal table lamp with exposed braided cord socket designed for cozy bedside tables and architectural studio desks.",
        mrp: 18.00,
        price: 12.00,
        wholesalePrice: 4.80,
        images: [product_img9],
        storeId: "runnerflo_warehouse_01",
        inStock: true,
        store: dummyStoreData,
        category: "Home Lighting",
        rating: dummyRatingsData,
        createdAt: '2026-04-01T10:00:00.000Z',
        updatedAt: '2026-04-10T10:00:00.000Z',
    },
    {
        id: "2128784393778724865",
        sku: "CJ1835718",
        name: "61 Keys Digital Electronic Music Piano",
        description: "Full-size 61-key portable digital keyboard piano with built-in rhythm tones, USB audio compatibility, and LED learning display.",
        mrp: 109.00,
        price: 85.00,
        wholesalePrice: 34.00,
        images: [product_img10],
        storeId: "runnerflo_warehouse_01",
        inStock: true,
        store: dummyStoreData,
        category: "Audio & TWS",
        rating: dummyRatingsData,
        createdAt: '2026-04-01T10:00:00.000Z',
        updatedAt: '2026-04-10T10:00:00.000Z',
    },
    {
        id: "2504230533491607600",
        sku: "CJBJ2345385",
        name: "Artisan Workshop Canvas Tote Bag",
        description: "Heavyweight stitched canvas shoulder tote featuring reinforced straps and wide inner organizer compartments.",
        mrp: 48.00,
        price: 37.27,
        wholesalePrice: 14.91,
        images: [product_img11],
        storeId: "runnerflo_warehouse_01",
        inStock: true,
        store: dummyStoreData,
        category: "Bags & Travel",
        rating: dummyRatingsData,
        createdAt: '2026-04-01T10:00:00.000Z',
        updatedAt: '2026-04-10T10:00:00.000Z',
    },
    {
        id: "1406539891558453248",
        sku: "CJXZNSX01493",
        name: "Flying Knit Mesh Casual Sneakers",
        description: "Featherlight breathable knit mesh casual sneakers with responsive EVA outsole engineered for all-day urban walking.",
        mrp: 12.90,
        price: 6.92,
        wholesalePrice: 2.77,
        images: [product_img12],
        storeId: "runnerflo_warehouse_01",
        inStock: true,
        store: dummyStoreData,
        category: "Sneakers",
        rating: dummyRatingsData,
        createdAt: '2026-04-01T10:00:00.000Z',
        updatedAt: '2026-04-10T10:00:00.000Z',
    }
];

export const ourSpecsData = [
    { title: "Runnerflo Warehouse Direct", description: "100% authentic CJ & Runnerflo Warehouse fulfillment with tracked global shipping.", icon: SendIcon, accent: '#05DF72' },
    { title: "7 Days Easy Return", description: "Hassle-free returns and warehouse quality guarantee on every merchant order.", icon: ClockFadingIcon, accent: '#FF8904' },
    { title: "24/7 AI Concierge Support", description: "Automated customer shopping assistance ready to answer product & delivery questions.", icon: HeadsetIcon, accent: '#0053e2' }
];

export const addressDummyData = {
    id: "addr_1",
    userId: "partner_runnerflo_01",
    name: "Runnerflo Demo Buyer",
    email: "buyer@runnerflo.io",
    street: "Jl. Jend. Sudirman Kav 52",
    city: "Jakarta Selatan",
    state: "DKI Jakarta",
    zip: "12190",
    country: "Indonesia",
    phone: "+628119008821",
    createdAt: '2026-04-01T10:00:00.000Z',
};

export const couponDummyData = [
    { code: "RUNNER10", description: "10% Off First Warehouse Order", discount: 10, forNewUser: true, forMember: false, isPublic: true, expiresAt: "2026-12-31T00:00:00.000Z", createdAt: "2026-04-01T08:00:00.000Z" },
    { code: "PARTNER20", description: "20% Off B2B Partner Bundle", discount: 20, forNewUser: false, forMember: true, isPublic: true, expiresAt: "2026-12-31T00:00:00.000Z", createdAt: "2026-04-01T08:00:00.000Z" },
];

export const dummyUserData = {
    id: "partner_runnerflo_01",
    name: "Runnerflo Merchant Hub",
    email: "merchants@runnerflo.io",
    image: gs_logo,
    cart: {}
};

export const orderDummyData = [
    {
        id: "rf_ord_1001",
        total: 112.00,
        status: "DELIVERED",
        userId: "partner_runnerflo_01",
        storeId: "runnerflo_warehouse_01",
        addressId: "addr_1",
        isPaid: true,
        paymentMethod: "STRIPE",
        createdAt: "2026-04-02T09:15:03.929Z",
        updatedAt: "2026-04-03T09:15:50.723Z",
        isCouponUsed: false,
        coupon: couponDummyData[0],
        orderItems: [
            { orderId: "rf_ord_1001", productId: productDummyData[0].id, quantity: 1, price: productDummyData[0].price, product: productDummyData[0] },
            { orderId: "rf_ord_1001", productId: productDummyData[1].id, quantity: 1, price: productDummyData[1].price, product: productDummyData[1] }
        ],
        address: addressDummyData,
        user: dummyUserData
    },
    {
        id: "rf_ord_1002",
        total: 66.30,
        status: "PROCESSING",
        userId: "partner_runnerflo_01",
        storeId: "runnerflo_warehouse_01",
        addressId: "addr_1",
        isPaid: true,
        paymentMethod: "COD",
        createdAt: "2026-04-04T09:14:35.923Z",
        updatedAt: "2026-04-04T09:15:52.535Z",
        isCouponUsed: true,
        coupon: couponDummyData[0],
        orderItems: [
            { orderId: "rf_ord_1002", productId: productDummyData[2].id, quantity: 1, price: productDummyData[2].price, product: productDummyData[2] },
            { orderId: "rf_ord_1002", productId: productDummyData[3].id, quantity: 1, price: productDummyData[3].price, product: productDummyData[3] }
        ],
        address: addressDummyData,
        user: dummyUserData
    }
];

export const storesDummyData = [
    dummyStoreData
];

export const dummyAdminDashboardData = {
    orders: 24,
    stores: 1,
    products: 12,
    revenue: "2,480.50",
    allOrders: [
        { createdAt: "2026-04-01T08:46:58.239Z", total: 145.6 },
        { createdAt: "2026-04-02T08:46:21.818Z", total: 214.2 },
        { createdAt: "2026-04-03T09:15:03.929Z", total: 421.6 },
        { createdAt: "2026-04-04T11:44:29.713Z", total: 198.4 },
        { createdAt: "2026-04-05T11:56:29.713Z", total: 312.0 }
    ]
};

export const dummyStoreDashboardData = {
    ratings: dummyRatingsData,
    totalOrders: 24,
    totalEarnings: 2480,
    totalProducts: 12
};
