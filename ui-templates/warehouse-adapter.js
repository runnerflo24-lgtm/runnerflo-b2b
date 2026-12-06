/**
 * Shared Runnerflo Warehouse Storefront Adapter
 * Dynamically binds products selected in catalog.html (localStorage 'runnerflo_store_config')
 * into any of the 4 Runnerflo UI/UX storefront templates, falling back cleanly to 12 curated CJ items.
 */
(function () {
  const DEFAULT_PRODUCTS = [
    {
      id: "1389408850003759104",
      sku: "CJZN1161802",
      title: "Full Circle Sleep Monitoring Smart Watch",
      category: "Watches",
      image: "https://cf.cjdropshipping.com/1620095706598.jpg",
      costPrice: 6.84,
      retailPrice: 17.10,
      qty: 18,
      origin: "Runnerflo Warehouse · CN"
    },
    {
      id: "8C71A3D7-AC03-4F07-A9A4-25DABE1562A3",
      sku: "CJYDEJYY00559",
      title: "TUNE120TWS Wireless Music Headphones",
      category: "Audio & TWS",
      image: "https://cf.cjdropshipping.com/20200708/1428098650339.png",
      costPrice: 8.70,
      retailPrice: 21.75,
      qty: 24,
      origin: "Runnerflo Warehouse · CN"
    },
    {
      id: "D9AF4BA2-ABEF-44C1-AB07-57D926383FE0",
      sku: "CJJT2605825",
      title: "Bluetooth Magnetic Transparent Speaker",
      category: "Speakers",
      image: "https://cf.cjdropshipping.com/15665760/220738497525.jpg",
      costPrice: 5.80,
      retailPrice: 14.50,
      qty: 30,
      origin: "Runnerflo Warehouse · CN"
    },
    {
      id: "5464826D-1727-40E3-BB43-45CB9A97F5B0",
      sku: "CJWWNSBJ00180",
      title: "Mechanical Business Casual Watch",
      category: "Watches",
      image: "https://cf.cjdropshipping.com/20180914/1287587721970.png",
      costPrice: 37.96,
      retailPrice: 94.90,
      qty: 10,
      origin: "Runnerflo Warehouse · CN"
    },
    {
      id: "2501140524161609000",
      sku: "CJNZ1832910",
      title: "FallWinter Cotton Padded Jacket 1014",
      category: "Apparel",
      image: "https://cf.cjdropshipping.com/quick/product/6a2b566b-11fa-4b79-b12c-fa1c21c63e30.jpg",
      costPrice: 21.89,
      retailPrice: 54.73,
      qty: 12,
      origin: "Runnerflo Warehouse · CN"
    },
    {
      id: "2504230533491607600",
      sku: "CJBJ2345385",
      title: "Ingenious Handmade Workshop Tote Bag",
      category: "Carry & Bags",
      image: "https://oss-cf.cjdropshipping.com/product/2025/04/23/05/6885b4fa-7bc0-4279-a0ff-6219b03579db.jpg",
      costPrice: 14.91,
      retailPrice: 37.27,
      qty: 16,
      origin: "Runnerflo Warehouse · CN"
    },
    {
      id: "1406539891558453248",
      sku: "CJXZNSX01493",
      title: "Flying Knit Mesh Casual Sneakers",
      category: "Footwear",
      image: "https://cf.cjdropshipping.com/0a73c385-e3b7-4e12-932e-c25e9915d477.jpg",
      costPrice: 2.77,
      retailPrice: 12.90,
      qty: 25,
      origin: "Runnerflo Warehouse · CN"
    },
    {
      id: "2128784393778724865",
      sku: "CJ1835718",
      title: "61 Keys Electronic Full Size Digital Piano",
      category: "Music & Audio",
      image: "https://cf.cjdropshipping.com/bda12b87-a99a-4cf1-ac78-42eb98aaf5c5.jpg",
      costPrice: 34.00,
      retailPrice: 85.00,
      qty: 8,
      origin: "Runnerflo Warehouse · CN"
    },
    {
      id: "C18AA15C-2E06-4067-9FB1-A06C97D78ACF",
      sku: "CJYDEJTX00221",
      title: "LED Flashing Cat Ear Wireless Headphones",
      category: "Audio & TWS",
      image: "https://cf.cjdropshipping.com/20200806/1084144593179.jpg",
      costPrice: 12.02,
      retailPrice: 30.05,
      qty: 20,
      origin: "Runnerflo Warehouse · CN"
    },
    {
      id: "1408594894716538880",
      sku: "CJJT1230268",
      title: "Retro Wood Hanging Desk Table Lamp",
      category: "Home Lighting",
      image: "https://cf.cjdropshipping.com/f03d5ba5-9e08-4680-9db3-f196695cdd54.jpg",
      costPrice: 4.80,
      retailPrice: 12.00,
      qty: 22,
      origin: "Runnerflo Warehouse · CN"
    },
    {
      id: "1438752583308152832",
      sku: "CJXZ2190233",
      title: "Air Cushion Sole Casual Sneakers",
      category: "Footwear",
      image: "https://cf.cjdropshipping.com/41fc1565-22cc-423e-8617-3646de340d64.jpg",
      costPrice: 10.30,
      retailPrice: 25.75,
      qty: 14,
      origin: "Runnerflo Warehouse · CN"
    },
    {
      id: "1383333247412473856",
      sku: "CJJT1148421",
      title: "Square Hollow Automatic Mechanical Watch",
      category: "Watches",
      image: "https://cf.cjdropshipping.com/1618657006096.png",
      costPrice: 13.70,
      retailPrice: 34.25,
      qty: 12,
      origin: "Runnerflo Warehouse · CN"
    }
  ];

  function esc(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeItem(raw, idx) {
    const cost = Number(raw.priceUSD ?? raw.price ?? raw.costPrice ?? 12) || 12;
    const retail = Number(
      raw.retailPriceUSD ?? raw.suggestedRetail ?? raw.retailPrice ?? (cost * 2.5)
    ) || Number((cost * 2.5).toFixed(2));
    const compare = Number((retail * 1.25).toFixed(2));
    return {
      id: String(raw.id || "rf_" + idx),
      sku: String(raw.sku || "RF-" + (1000 + idx)),
      title: String(raw.title || raw.name || "Runnerflo Warehouse Product"),
      category: String(raw.category || "Warehouse Essentials"),
      image: String(raw.image || (Array.isArray(raw.images) ? raw.images[0] : "") || DEFAULT_PRODUCTS[0].image),
      costPrice: Number(cost.toFixed(2)),
      retailPrice: Number(retail.toFixed(2)),
      comparePrice: compare,
      qty: Number(raw.qty || 10),
      origin: String(raw.origin || "Runnerflo Warehouse"),
      rating: (4.7 + ((idx % 4) * 0.08)).toFixed(1),
      reviews: 18 + (idx * 7) % 45
    };
  }

  function rfLoadWarehouseProducts() {
    let items = null;
    let fromUserSelection = false;
    let storeName = "Runnerflo";

    if (Array.isArray(window.__RF_INJECTED_ITEMS__) && window.__RF_INJECTED_ITEMS__.length > 0) {
      items = window.__RF_INJECTED_ITEMS__;
      fromUserSelection = true;
    } else {
      try {
        const rawConfig = localStorage.getItem("runnerflo_store_config");
        if (rawConfig) {
          const parsed = JSON.parse(rawConfig);
          if (parsed && Array.isArray(parsed.items) && parsed.items.length > 0) {
            items = parsed.items;
            fromUserSelection = true;
          }
          if (parsed && parsed.storeName) storeName = String(parsed.storeName);
        }
        const tenantId = localStorage.getItem("runnerflo_tenant_id");
        if (tenantId && tenantId.trim() && storeName === "Runnerflo") {
          const cleanCode = tenantId.trim().replace(/^(TENANT_|RF-)/i, "").replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 8);
          if (cleanCode) storeName = "Tenant " + cleanCode;
        }
      } catch (err) {
        console.warn("Runnerflo storage read fallback:", err);
      }
    }

    const source = items && items.length ? items : DEFAULT_PRODUCTS;
    const normalized = source.map(normalizeItem);
    return {
      items: normalized,
      fromUserSelection,
      storeName,
      categories: Array.from(new Set(normalized.map((p) => p.category)))
    };
  }

  function rfCreateStoreEngine(onRender) {
    const cart = [];

    function getState() {
      return rfLoadWarehouseProducts();
    }

    function addToCart(id) {
      const { items } = getState();
      const prod = items.find((p) => String(p.id) === String(id));
      if (!prod) return;
      const existing = cart.find((c) => String(c.id) === String(id));
      if (existing) {
        existing.cartQty += 1;
      } else {
        cart.push({ ...prod, cartQty: 1 });
      }
      if (typeof onRender === "function") onRender(getState(), cart);
    }

    function updateCartQty(id, delta) {
      const idx = cart.findIndex((c) => String(c.id) === String(id));
      if (idx === -1) return;
      cart[idx].cartQty += delta;
      if (cart[idx].cartQty <= 0) cart.splice(idx, 1);
      if (typeof onRender === "function") onRender(getState(), cart);
    }

    window.addEventListener("message", function (e) {
      if (e.data && e.data.type === "RF_SYNC_PRODUCTS" && Array.isArray(e.data.items)) {
        window.__RF_INJECTED_ITEMS__ = e.data.items;
        if (typeof onRender === "function") onRender(getState(), cart);
      }
    });

    window.addEventListener("storage", function (e) {
      if (e.key === "runnerflo_store_config") {
        window.__RF_INJECTED_ITEMS__ = null;
        if (typeof onRender === "function") onRender(getState(), cart);
      }
    });

    return { getState, addToCart, updateCartQty, cart, esc };
  }

  window.RF_DEFAULT_WAREHOUSE_ITEMS = DEFAULT_PRODUCTS;
  window.rfLoadWarehouseProducts = rfLoadWarehouseProducts;
  window.rfCreateStoreEngine = rfCreateStoreEngine;
  window.rfEsc = esc;
})();
