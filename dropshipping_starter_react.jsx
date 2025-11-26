import React, { useState, useEffect, createContext, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Dropshipping starter (single-file React component)
// - Default export is a React component that renders a responsive homepage + cart page
// - Theme switching: light/dark/colorful + six style-presets (minimal, modern, bold, cute, corporate, tech)
// - Uses Tailwind utility classes for layout and quick styling. Also applies CSS variables for theme tokens.
// - Includes placeholders for products and supplier import links (AliExpress, Zendrop)
// - Cart persisted to localStorage

/* USAGE

1) Place this file in a React project that has Tailwind configured (e.g. CRA + Tailwind, Next.js with Tailwind).
2) Import and render <DropshipApp /> at top level (e.g. pages/index.jsx or App.jsx).
3) If you don't have Tailwind, basic inline styles exist but result will be less pretty.

*/

// ----------------- Theme system -----------------
const THEMES = {
  light: {
    name: "Light",
    vars: {
      "--bg": "#ffffff",
      "--surface": "#f8fafc",
      "--muted": "#6b7280",
      "--text": "#0f172a",
      "--accent": "#2563eb",
      "--accent-2": "#06b6d4",
      "--card-shadow": "rgba(2,6,23,0.06)",
    },
  },
  dark: {
    name: "Dark",
    vars: {
      "--bg": "#0b1220",
      "--surface": "#071023",
      "--muted": "#94a3b8",
      "--text": "#e6eef8",
      "--accent": "#60a5fa",
      "--accent-2": "#34d399",
      "--card-shadow": "rgba(2,6,23,0.6)",
    },
  },
  colorful: {
    name: "Colorful",
    vars: {
      "--bg": "#fff7ed",
      "--surface": "#fff1f2",
      "--muted": "#6b21a8",
      "--text": "#1f2937",
      "--accent": "#ef4444",
      "--accent-2": "#f59e0b",
      "--card-shadow": "rgba(234,88,12,0.08)",
    },
  },
};

const PRESETS = {
  minimal: { name: "Minimal", font: "Inter, system-ui, sans-serif", radius: "8px" },
  modern: { name: "Modern", font: "Inter, system-ui, sans-serif", radius: "12px" },
  bold: { name: "Bold", font: "'Poppins', system-ui, sans-serif", radius: "6px" },
  cute: { name: "Cute", font: "'Baloo 2', cursive, sans-serif", radius: "16px" },
  corporate: { name: "Corporate", font: "'Roboto', system-ui, sans-serif", radius: "6px" },
  tech: { name: "Tech", font: "'JetBrains Mono', monospace, sans-serif", radius: "6px" },
};

const ThemeContext = createContext();

function ThemeProvider({ children }) {
  const [themeKey, setThemeKey] = useState(() => localStorage.getItem("ds_theme") || "light");
  const [presetKey, setPresetKey] = useState(() => localStorage.getItem("ds_preset") || "modern");

  useEffect(() => {
    const theme = THEMES[themeKey];
    if (!theme) return;
    Object.entries(theme.vars).forEach(([k, v]) => {
      document.documentElement.style.setProperty(k, v);
    });
    localStorage.setItem("ds_theme", themeKey);
  }, [themeKey]);

  useEffect(() => {
    const preset = PRESETS[presetKey];
    if (!preset) return;
    document.documentElement.style.setProperty("--ui-radius", preset.radius);
    document.documentElement.style.setProperty("--ui-font", preset.font);
    localStorage.setItem("ds_preset", presetKey);
  }, [presetKey]);

  return (
    <ThemeContext.Provider value={{ themeKey, setThemeKey, presetKey, setPresetKey }}>
      {children}
    </ThemeContext.Provider>
  );
}

function useTheme() {
  return useContext(ThemeContext);
}

// ----------------- Sample product data -----------------
const SAMPLE_PRODUCTS = [
  {
    id: "ALI-1001",
    title: "Minimal Leather Wallet",
    price: 24.99,
    image: "https://via.placeholder.com/480x360?text=Leather+Wallet",
    supplier: "AliExpress",
    supplierUrl: "https://www.aliexpress.com/item/placeholder",
    tags: ["minimal", "modern"],
  },
  {
    id: "ZEND-2002",
    title: "Cute Cartoon Phone Case",
    price: 9.95,
    image: "https://via.placeholder.com/480x360?text=Cute+Phone+Case",
    supplier: "Zendrop",
    supplierUrl: "https://www.zendrop.com/product/placeholder",
    tags: ["cute", "bold"],
  },
  {
    id: "ALI-1003",
    title: "Wireless Tech Headset",
    price: 59.0,
    image: "https://via.placeholder.com/480x360?text=Tech+Headset",
    supplier: "AliExpress",
    supplierUrl: "https://www.aliexpress.com/item/placeholder",
    tags: ["tech", "modern"],
  },
  {
    id: "ZEND-2004",
    title: "Corporate Backpack",
    price: 39.5,
    image: "https://via.placeholder.com/480x360?text=Corporate+Backpack",
    supplier: "Zendrop",
    supplierUrl: "https://www.zendrop.com/product/placeholder",
    tags: ["corporate", "minimal"],
  },
  {
    id: "ALI-1005",
    title: "Bold Statement Tee",
    price: 19.99,
    image: "https://via.placeholder.com/480x360?text=Bold+Tee",
    supplier: "AliExpress",
    supplierUrl: "https://www.aliexpress.com/item/placeholder",
    tags: ["bold", "modern"],
  },
];

// ----------------- Cart logic -----------------
function useCart() {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ds_cart") || "[]");
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("ds_cart", JSON.stringify(items));
  }, [items]);

  function add(product, qty = 1) {
    setItems((prev) => {
      const found = prev.find((p) => p.id === product.id);
      if (found) return prev.map((p) => (p.id === product.id ? { ...p, qty: p.qty + qty } : p));
      return [...prev, { ...product, qty }];
    });
  }

  function remove(id) {
    setItems((prev) => prev.filter((p) => p.id !== id));
  }

  function update(id, qty) {
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, qty } : p)));
  }

  function clear() {
    setItems([]);
  }

  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);

  return { items, add, remove, update, clear, subtotal };
}

// ----------------- UI components -----------------
function Header({ onOpenCart, cartCount, onNavigateHome }) {
  const { themeKey, setThemeKey, presetKey, setPresetKey } = useTheme();
  return (
    <header className="w-full sticky top-0 z-40" style={{ background: "var(--surface)", boxShadow: "0 1px 0 rgba(0,0,0,0.04)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <button onClick={onNavigateHome} className="text-lg font-semibold" style={{ color: "var(--text)", fontFamily: "var(--ui-font)" }}>
              Dropship Studio
            </button>
            <div className="hidden md:flex items-center gap-2 text-sm text-gray-500">
              <span className="px-2 py-1 rounded text-xs" style={{ background: "rgba(0,0,0,0.03)" }}>
                Supplier: AliExpress / Zendrop
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select value={presetKey} onChange={(e) => setPresetKey(e.target.value)} className="hidden sm:block px-2 py-1 rounded" style={{ background: "transparent", color: "var(--text)" }}>
              {Object.entries(PRESETS).map(([k, p]) => (
                <option key={k} value={k}>{p.name}</option>
              ))}
            </select>

            <select value={themeKey} onChange={(e) => setThemeKey(e.target.value)} className="px-2 py-1 rounded" style={{ background: "transparent", color: "var(--text)" }}>
              {Object.entries(THEMES).map(([k, t]) => (
                <option key={k} value={k}>{t.name}</option>
              ))}
            </select>

            <button onClick={onOpenCart} aria-label="Open cart" className="relative px-3 py-1 rounded" style={{ background: "transparent", color: "var(--text)" }}>
              Cart
              {cartCount > 0 && <span className="absolute -top-2 -right-2 text-xs px-1 rounded-full" style={{ background: "var(--accent)", color: "white" }}>{cartCount}</span>}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

function Hero({ onShop }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold" style={{ color: "var(--text)", fontFamily: "var(--ui-font)" }}>
            Beautifully curated dropshipping store templates
          </h1>
          <p className="mt-4 text-md" style={{ color: "var(--muted)" }}>
            Multiple design presets, responsive layouts, and supplier placeholders (AliExpress, Zendrop). Switch styles instantly to preview how your products will look — from minimal to bold.
          </p>
          <div className="mt-6 flex gap-3">
            <button onClick={onShop} className="px-4 py-2 rounded shadow" style={{ background: "var(--accent)", color: "white" }}>Shop products</button>
            <a href="#" className="px-4 py-2 rounded" style={{ background: "transparent", border: "1px solid rgba(0,0,0,0.06)", color: "var(--text)" }}>Learn more</a>
          </div>
        </div>
        <div className="rounded-lg overflow-hidden shadow" style={{ boxShadow: "0 10px 30px var(--card-shadow)" }}>
          <img src="https://via.placeholder.com/900x600?text=Featured+Collection" alt="Featured" className="w-full h-full object-cover" />
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product, onAdd }) {
  return (
    <div className="bg-[var(--surface)] p-4 rounded-lg" style={{ boxShadow: "0 6px 14px var(--card-shadow)" }}>
      <div className="aspect-w-4 aspect-h-3 overflow-hidden rounded" style={{ borderRadius: "calc(var(--ui-radius) - 2px)" }}>
        <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
      </div>
      <div className="mt-3">
        <div className="flex items-center justify-between">
          <h3 className="font-medium" style={{ color: "var(--text)" }}>{product.title}</h3>
          <div className="text-sm font-semibold" style={{ color: "var(--accent)" }}>${product.price.toFixed(2)}</div>
        </div>
        <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>Supplier: {product.supplier}</p>
        <div className="mt-3 flex gap-2">
          <button onClick={() => onAdd(product)} className="flex-1 px-3 py-2 rounded" style={{ background: "var(--accent)", color: "white" }}>Add to cart</button>
          <a href={product.supplierUrl} target="_blank" rel="noreferrer" className="px-3 py-2 rounded border" style={{ color: "var(--text)", borderColor: "rgba(0,0,0,0.06)" }}>Import</a>
        </div>
      </div>
    </div>
  );
}

function ProductGrid({ products, onAdd }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold" style={{ color: "var(--text)", fontFamily: "var(--ui-font)" }}>Products</h2>
        <div className="text-sm leading-none" style={{ color: "var(--muted)" }}>Placeholders: AliExpress / Zendrop</div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onAdd={onAdd} />
        ))}
      </div>
    </section>
  );
}

function CartPage({ cart, onUpdate, onRemove, onClear, onCheckout }) {
  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="text-2xl font-semibold mb-6" style={{ color: "var(--text)" }}>Your Cart</h2>
      {cart.items.length === 0 ? (
        <div style={{ color: "var(--muted)" }}>
          Cart is empty. Add products from the home page.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-[var(--surface)] p-4 rounded" style={{ boxShadow: "0 8px 20px var(--card-shadow)" }}>
            {cart.items.map((it) => (
              <div key={it.id} className="flex items-center gap-4 py-3 border-b last:border-b-0" style={{ borderColor: "rgba(0,0,0,0.04)" }}>
                <img src={it.image} alt={it.title} className="w-20 h-20 object-cover rounded" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div style={{ color: "var(--text)", fontWeight: 600 }}>{it.title}</div>
                    <div style={{ color: "var(--accent)" }}>${(it.price * it.qty).toFixed(2)}</div>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <input type="number" value={it.qty} min={1} onChange={(e) => onUpdate(it.id, Math.max(1, Number(e.target.value)))} className="w-20 px-2 py-1 rounded" />
                    <button onClick={() => onRemove(it.id)} className="px-3 py-1 rounded" style={{ background: "transparent", color: "var(--muted)" }}>Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="bg-[var(--surface)] p-4 rounded" style={{ boxShadow: "0 8px 20px var(--card-shadow)" }}>
            <div className="mb-4 text-sm" style={{ color: "var(--muted)" }}>Order summary</div>
            <div className="flex items-center justify-between mb-2"><span style={{ color: "var(--muted)" }}>Subtotal</span><strong style={{ color: "var(--text)" }}>${cart.subtotal.toFixed(2)}</strong></div>
            <div className="flex items-center justify-between mb-4"><span style={{ color: "var(--muted)" }}>Shipping</span><span style={{ color: "var(--muted)" }}>Calculated at checkout</span></div>
            <div className="flex flex-col gap-2">
              <button onClick={onCheckout} className="px-4 py-2 rounded" style={{ background: "var(--accent)", color: "white" }}>Checkout</button>
              <button onClick={onClear} className="px-4 py-2 rounded" style={{ background: "transparent", border: "1px solid rgba(0,0,0,0.06)", color: "var(--text)" }}>Clear cart</button>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}

// ----------------- App -----------------
export default function DropshipApp() {
  const cart = useCart();
  const [route, setRoute] = useState("home");

  useEffect(() => {
    function onHash() {
      const h = location.hash.replace("#", "");
      if (h === "cart") setRoute("cart");
      else setRoute("home");
    }
    window.addEventListener("hashchange", onHash);
    onHash();
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  function openCart() {
    location.hash = "cart";
  }
  function goHome() {
    location.hash = "";
  }

  function checkout() {
    // placeholder: in a real store you'd redirect to a checkout provider
    alert("Checkout placeholder — integrate with Stripe / Shopify / payment gateway.");
  }

  return (
    <ThemeProvider>
      <div style={{ background: "var(--bg)", minHeight: "100vh", fontFamily: "var(--ui-font)", transition: "background 220ms ease" }}>
        <Header onOpenCart={openCart} cartCount={cart.items.length} onNavigateHome={goHome} />
        <main>
          <AnimatePresence mode="wait">
            {route === "home" && (
              <motion.div key="home" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                <Hero onShop={() => { document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }} />
                <ProductGrid products={SAMPLE_PRODUCTS} onAdd={(p) => cart.add(p)} />

                <section id="themes" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <h3 className="text-lg font-semibold" style={{ color: "var(--text)" }}>Quick presets</h3>
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                    {Object.keys(PRESETS).map((k) => (
                      <ThemePreview key={k} presetKey={k} name={PRESETS[k].name} />
                    ))}
                  </div>
                </section>

                <footer className="py-8 text-center text-sm" style={{ color: "var(--muted)" }}>
                  © {new Date().getFullYear()} Dropship Studio — placeholders for AliExpress & Zendrop
                </footer>
              </motion.div>
            )}

            {route === "cart" && (
              <motion.div key="cart" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                <CartPage cart={cart} onUpdate={cart.update} onRemove={cart.remove} onClear={cart.clear} onCheckout={checkout} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </ThemeProvider>
  );
}

function ThemePreview({ presetKey, name }) {
  const { setPresetKey } = useTheme();
  return (
    <button onClick={() => setPresetKey(presetKey)} className="p-4 rounded text-center" style={{ background: "var(--surface)", color: "var(--text)" }}>
      <div className="h-12 mb-2 rounded" style={{ background: "linear-gradient(90deg, var(--accent), var(--accent-2))", boxShadow: "0 6px 18px var(--card-shadow)" }} />
      <div className="text-sm">{name}</div>
    </button>
  );
}

// ----------------- small global style snippet -----------------
// Insert a tiny style so the demo looks consistent even w/out a global CSS file.
(function injectStyles() {
  if (typeof document === "undefined") return;
  const s = document.createElement("style");
  s.innerHTML = `:root{--bg:#ffffff;--surface:#f8fafc;--muted:#6b7280;--text:#0f172a;--accent:#2563eb;--accent-2:#06b6d4;--card-shadow:rgba(2,6,23,0.06);--ui-radius:12px;--ui-font:Inter, system-ui, sans-serif}body{background:var(--bg);color:var(--text);margin:0;padding:0;font-family:var(--ui-font)}img{display:block}button{cursor:pointer}input{border:1px solid rgba(0,0,0,0.06)}.aspect-w-4{position:relative}.aspect-w-4:before{content:'';display:block;padding-top:75%}.aspect-w-4>img{position:absolute;top:0;left:0;width:100%;height:100%}`;
  document.head.appendChild(s);
})();
