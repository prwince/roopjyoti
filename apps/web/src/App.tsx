import { useEffect, useRef, useState } from "react";
import { Admin } from "./components/Admin";
import { Storefront } from "./components/Storefront";
import { api } from "./lib/catalog";
import type { Product, Settings } from "./lib/catalog";
import "./App.css";

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<Settings>({
    whatsapp: "",
    email: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const initialRequests = useRef<{
    products: Promise<Product[]>;
    settings: Promise<Settings>;
  } | null>(null);

  function fetchProducts() {
    api<Product[]>("/products")
      .then(setProducts)
      .catch(() =>
        setError(
          "The collection is unavailable right now. Please try again shortly.",
        ),
      )
      .finally(() => setLoading(false));
  }

  function reloadProducts() {
    setLoading(true);
    setError("");
    fetchProducts();
  }

  useEffect(() => {
    let active = true;
    initialRequests.current ??= {
      products: api<Product[]>("/products"),
      settings: api<Settings>("/settings"),
    };

    initialRequests.current.products
      .then((result) => {
        if (active) setProducts(result);
      })
      .catch(() => {
        if (active)
          setError(
            "The collection is unavailable right now. Please try again shortly.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    initialRequests.current.settings
      .then((result) => {
        if (active) setSettings(result);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  if (window.location.pathname.replace(/\/$/, "") === "/admin") {
    return (
      <Admin
        products={products}
        reload={reloadProducts}
        loading={loading}
        error={error}
      />
    );
  }

  return (
    <Storefront
      products={products}
      loading={loading}
      error={error}
      reload={reloadProducts}
      settings={settings}
    />
  );
}

export default App;