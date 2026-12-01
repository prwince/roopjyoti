import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Flame,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { api, imageSource, money } from "../lib/catalog";
import type { Product } from "../lib/catalog";
import { Brand, Modal } from "./Shared";
import { ProductForm } from "./ProductForm";

type AdminProps = {
  products: Product[];
  reload: () => void;
  loading: boolean;
  error: string;
};

function AdminLogin({
  onLogin,
}: {
  onLogin: (password: string) => Promise<void>;
}) {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await onLogin(password);
      setPassword("");
    } catch (failure) {
      setMessage((failure as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-wrap">
      <div className="login-mark">
        <LockKeyhole size={25} strokeWidth={1.3} />
      </div>
      <span className="eyebrow">A LITTLE SPACE TO CREATE</span>
      <h1>The Roopjyoti Studio</h1>
      <p>Welcome back. Let&apos;s bring a little light to the collection.</p>
      <form onSubmit={submit}>
        <label>
          Studio password
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoFocus
          />
        </label>
        {message && (
          <p className="form-error" role="alert">
            {message}
          </p>
        )}
        <button className="button button-primary" disabled={busy}>
          {busy ? (
            <LoaderCircle className="spin" size={17} />
          ) : (
            <LockKeyhole size={16} />
          )}
          {busy ? "Signing in..." : "Enter the studio"}
          <ArrowRight size={16} />
        </button>
      </form>
      <span className="login-secure">
        <ShieldCheck size={14} /> A private space for the Roopjyoti team.
      </span>
    </main>
  );
}

function ProductTable({
  products,
  query,
  onEdit,
  onDelete,
}: {
  products: Product[];
  query: string;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}) {
  const shown = products.filter((product) =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Collection</th>
            <th>Price</th>
            <th>Status</th>
            <th>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {shown.map((product) => (
            <tr key={product.id}>
              <td>
                <div className="admin-product">
                  <img src={imageSource(product.image)} alt="" />
                  <div>
                    <strong>{product.name}</strong>
                    <span>{product.scent}</span>
                  </div>
                </div>
              </td>
              <td>{product.category}</td>
              <td>{money(product.price)}</td>
              <td>
                <span
                  className={`status-pill ${product.available ? "" : "status-off"}`}
                >
                  {product.available ? "Available" : "Unavailable"}
                </span>
              </td>
              <td>
                <div className="table-actions">
                  <button
                    className="icon-button"
                    aria-label={`Edit ${product.name}`}
                    title="Edit product"
                    onClick={() => onEdit(product)}
                  >
                    <Pencil size={17} />
                  </button>
                  <button
                    className="icon-button danger"
                    aria-label={`Delete ${product.name}`}
                    title="Delete product"
                    onClick={() => onDelete(product)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!shown.length && (
        <div className="empty-state">
          <Flame size={28} />
          <h3>{query ? "No matching products." : "Your first little light starts here."}</h3>
          <p>{query ? "Try another search." : "Add a candle to begin your collection."}</p>
        </div>
      )}
    </div>
  );
}

export function Admin({ products, reload, loading, error }: AdminProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    api("/admin/session")
      .then(() => {
        if (active) setAuthenticated(true);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function login(password: string) {
    await api("/admin/login", {
      method: "POST",
      body: JSON.stringify({ password }),
    });
    setAuthenticated(true);
  }

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    setMessage("");
    try {
      await api(`/products/${deleting.id}`, { method: "DELETE" });
      setDeleting(null);
      reload();
      setMessage("Product removed from the catalogue.");
    } catch (failure) {
      setMessage((failure as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try {
      await api("/admin/logout", { method: "POST" });
      setAuthenticated(false);
      setMessage("");
    } catch (failure) {
      setMessage((failure as Error).message);
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <Brand />
        <a href="/" className="text-link">
          <ArrowLeft size={16} /> Back to the shop
        </a>
      </header>
      {checking ? (
        <div className="admin-loading">
          <LoaderCircle className="spin" /> Opening the studio...
        </div>
      ) : !authenticated ? (
        <AdminLogin onLogin={login} />
      ) : (
        <main className="admin-main">
          <div className="admin-title">
            <div>
              <span className="eyebrow">THE JOY OF MAKING</span>
              <h1>Your candle collection</h1>
              <p>{products.length} products, each with a little story.</p>
            </div>
            <div className="admin-title-actions">
              <button
                className="icon-button"
                aria-label="Sign out"
                title="Sign out"
                onClick={logout}
              >
                <LogOut size={20} />
              </button>
              <button
                className="button button-primary"
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                <Plus size={18} /> Add product
              </button>
            </div>
          </div>
          {message && (
            <p className="admin-notice" role="status">
              {message}
            </p>
          )}
          <div className="admin-search">
            <Search size={17} />
            <input
              aria-label="Search products"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search your collection..."
            />
            <span>{products.filter((product) =>
              `${product.name} ${product.category}`
                .toLowerCase()
                .includes(query.toLowerCase()),
            ).length} products</span>
          </div>
          {error ? (
            <div className="empty-state">
              <p>{error}</p>
              <button className="button button-outline" onClick={reload}>
                Try again
              </button>
            </div>
          ) : loading ? (
            <p className="admin-loading">Loading your collection...</p>
          ) : (
            <ProductTable
              products={products}
              query={query}
              onEdit={(product) => {
                setEditing(product);
                setFormOpen(true);
              }}
              onDelete={setDeleting}
            />
          )}
          <p className="admin-bottom-note">
            <Check size={15} /> Saved products appear in your public collection
            automatically.
          </p>
        </main>
      )}
      <Modal
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editing ? "Edit product" : "Add product"}
        description="Manage the details shown in the public catalogue."
        className="form-dialog"
      >
        {formOpen && (
          <ProductForm
            product={editing}
            onCancel={() => setFormOpen(false)}
            onSave={() => {
              setFormOpen(false);
              reload();
              setMessage(
                editing
                  ? "Your changes are live in the catalogue."
                  : "Your new candle is live in the catalogue.",
              );
            }}
          />
        )}
      </Modal>
      <Modal
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open && !busy) setDeleting(null);
        }}
        title="Remove this candle?"
        description="This permanently removes the product from the public catalogue."
        className="confirm-dialog"
      >
        <Trash2 size={26} />
        <h2>Remove this candle?</h2>
        <p>
          {deleting?.name} will be permanently removed from your collection.
        </p>
        <div className="form-actions">
          <button
            className="button button-outline"
            onClick={() => setDeleting(null)}
            disabled={busy}
          >
            Keep it
          </button>
          <button
            className="button button-danger"
            onClick={remove}
            disabled={busy}
          >
            {busy ? "Removing..." : "Remove product"}
          </button>
        </div>
      </Modal>
    </div>
  );
}