import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowDown,
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Clock3,
  Flame,
  Flower2,
  Gift,
  Heart,
  Leaf,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Weight,
  X,
} from "lucide-react";
import "./App.css";

const bundledImages = import.meta.glob<string>("./assets/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const imageOptions = Object.keys(bundledImages).map((path) => path.split("/").pop()!);
const imageSource = (image: string) => bundledImages[`./assets/${image}`] ?? image;

type Category = "Signature" | "Botanical" | "Celebration" | "Gift Sets";
type Product = {
  id: string;
  name: string;
  category: Category;
  price: number;
  scent: string;
  description: string;
  image: string;
  images?: string[];
  weight: string;
  burn_time: string;
  badge: string;
  available: boolean;
};
type Settings = { whatsapp: string; email: string };
const categories = [
  "All candles",
  "Signature",
  "Botanical",
  "Celebration",
  "Gift Sets",
] as const;
const money = (price: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
const blankProduct: Omit<Product, "id"> = {
  name: "",
  category: "Signature",
  price: 890,
  scent: "",
  description: "",
  image: "",
  images: [],
  weight: "200 g",
  burn_time: "40 hours",
  badge: "",
  available: true,
};
const heroImage = imageSource("c1.webp");
const currentYear = new Date().getFullYear();

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(
      typeof body?.detail === "string"
        ? body.detail
        : response.status === 422
          ? "Please check all product fields and select a product image."
          : "Unable to connect. Please try again.",
    );
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  className = "",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className={`dialog-content ${className}`}>
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <Dialog.Description className="sr-only">
            {description}
          </Dialog.Description>
          <Dialog.Close
            className="icon-button dialog-close"
            aria-label="Close dialog"
          >
            <X size={21} />
          </Dialog.Close>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Brand({ light = false }: { light?: boolean }) {
  return (
    <a
      className={`brand ${light ? "brand-light" : ""}`}
      href="/"
      aria-label="Roopjyoti home"
    >
      <span className="brand-symbol">
        <Flame size={30} strokeWidth={1.2} />
      </span>
      <span>
        RoopJyoti
        <span className="brand-caption">
          SCENTED CANDLES
        </span>
      </span>
    </a>
  );
}

function EnquiryLinks({
  product,
  settings,
}: {
  product?: Product;
  settings: Settings;
}) {
  const message = product
    ? `Hello Roopjyoti! I'd love to know more about ${product.name} (${money(product.price)}).`
    : "Hello Roopjyoti! I'd love to enquire about your candles and gifting.";
  const number = settings.whatsapp.replace(/\D/g, "");
  if (!number && !settings.email)
    return (
      <p className="contact-unconfigured">
        <Mail size={17} /> Enquiries will open soon. Please check back.
      </p>
    );
  return (
    <div className="enquiry-links">
      {number && (
        <a
          className="button button-primary"
          href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle size={18} /> Enquire on WhatsApp{" "}
          <ArrowRight size={17} />
        </a>
      )}
      {settings.email && (
        <a
          className="button button-outline"
          href={`mailto:${settings.email}?subject=${encodeURIComponent(product ? `Enquiry: ${product.name}` : "Candles & gifting enquiry")}&body=${encodeURIComponent(message)}`}
        >
          <Mail size={18} /> Enquire by email
        </a>
      )}
    </div>
  );
}

function ProductDetails({
  product,
  onClose,
  settings,
}: {
  product: Product | null;
  onClose: () => void;
  settings: Settings;
}) {
  const [selection, setSelection] = useState<{ productId: string; image: string } | null>(null);
  const images = product ? [product.image, ...(product.images ?? [])] : [];
  const selectedImage = selection && selection.productId === product?.id && images.includes(selection.image)
    ? selection.image
    : images[0];
  return (
    <Modal
      open={!!product}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={product?.name || "Candle details"}
      description="Fragrance, candle details, and order enquiries."
      className="product-dialog"
    >
      {product && (
        <>
          <div className="detail-gallery">
            <img className="detail-image" src={imageSource(selectedImage)} alt={product.name} />
            {images.length > 1 && (
              <div className="detail-thumbnails" aria-label="Product images">
                {images.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    className={image === selectedImage ? "selected" : ""}
                    aria-label={`View image ${index + 1} of ${images.length}`}
                    aria-pressed={image === selectedImage}
                    onClick={() => setSelection({ productId: product.id, image })}
                  >
                    <img src={imageSource(image)} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="detail-copy">
            <span className="eyebrow">
              THE {product.category.toUpperCase()} COLLECTION
            </span>
            <h2>{product.name}</h2>
            <p className="detail-scent">{product.scent}</p>
            <p className="detail-price">
              {money(product.price)} <span>inclusive of all taxes</span>
            </p>
            <p className="detail-description">{product.description}</p>
            <div className="detail-specs">
              <span>
                <Weight size={18} />
                {product.weight}
              </span>
              <span>
                <Clock3 size={18} />
                {product.burn_time}
              </span>
              <span>
                <Leaf size={18} />
                Soy wax
              </span>
            </div>
            <p
              className={`availability ${!product.available ? "unavailable" : ""}`}
            >
              <span />
              {product.available
                ? "Available, poured with love"
                : "Currently unavailable"}
            </p>
            {product.available ? (
              <EnquiryLinks product={product} settings={settings} />
            ) : (
              <p className="muted">
                This candle is taking a little break. Explore another fragrance.
              </p>
            )}
            <p className="detail-note">
              Every candle is hand-poured. A little individuality comes
              naturally.
            </p>
          </div>
        </>
      )}
    </Modal>
  );
}

function Storefront({
  products,
  loading,
  error,
  reload,
  settings,
}: {
  products: Product[];
  loading: boolean;
  error: string;
  reload: () => void;
  settings: Settings;
}) {
  const [category, setCategory] = useState<string>("All candles");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [sort, setSort] = useState("featured");
  const [selected, setSelected] = useState<Product | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [contact, setContact] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const filtered = products
    .filter(
      (product) =>
        (category === "All candles" || product.category === category) &&
        `${product.name} ${product.scent} ${product.category}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .sort((first, second) =>
      sort === "price-low"
        ? first.price - second.price
        : sort === "price-high"
          ? second.price - first.price
          : sort === "name"
            ? first.name.localeCompare(second.name)
            : 0,
    );
  function chooseCategory(next: string) {
    setCategory(next);
    setMobileMenu(false);
  }
  return (
    <>
      <div className="announcement">
        <span>A little light. A little love. A moment that's yours.</span>
        <Flower2 size={13} />
        <span>Hand-poured in India</span>
      </div>
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <nav
            className={mobileMenu ? "main-nav is-open" : "main-nav"}
            aria-label="Main navigation"
          >
            <a
              className="active"
              href="#collection"
              onClick={() => chooseCategory("All candles")}
            >
              Our candles <ChevronDown size={13} />
            </a>
            <a href="#story" onClick={() => setMobileMenu(false)}>
              Our story
            </a>
            <a href="#collection" onClick={() => chooseCategory("Gift Sets")}>
              Thoughtful gifting <Gift size={15} />
            </a>
          </nav>
          <div className="header-actions">
            <button
              className="icon-button"
              aria-label="Search candles"
              title="Search candles"
              onClick={() => {
                setSearchOpen(!searchOpen);
                setTimeout(() => searchRef.current?.focus(), 0);
              }}
            >
              <Search size={20} />
            </button>
            <span className="header-divider" />
            <button className="header-contact" onClick={() => setContact(true)}>
              Let's talk <ArrowRight size={16} />
            </button>
            <button
              className="icon-button mobile-toggle"
              aria-label="Toggle navigation"
              aria-expanded={mobileMenu}
              onClick={() => setMobileMenu(!mobileMenu)}
            >
              {mobileMenu ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
        {searchOpen && (
          <div className="search-strip">
            <Search size={18} />
            <input
              ref={searchRef}
              aria-label="Search by candle or fragrance"
              placeholder="Find your favourite candle or fragrance..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                document
                  .getElementById("collection")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            />
            <button
              className="icon-button"
              aria-label="Close search"
              onClick={() => {
                setSearchOpen(false);
                setSearch("");
              }}
            >
              <X size={18} />
            </button>
          </div>
        )}
      </header>
      <main>
        <section className="hero">
          <img
            className="hero-photo"
            src={heroImage}
            alt="A collection of hand-poured candles, glowing with warm light"
            fetchPriority="high"
          />
          <div className="hero-shade" />
          <div className="hero-content">
            <span className="eyebrow hero-eyebrow">
              <span /> SMALL BATCHES. SOULFUL SCENTS.
            </span>
            <h1 className="hero-brand">Roopjyoti</h1>
            <p className="hero-heading">
              A softer glow.
              <br />A slower moment.
            </p>
            <p className="hero-description">
              Handcrafted candles for the spaces you love
              <br className="desktop-break" /> and the moments you want to
              linger in.
            </p>
            <a
              className="button button-light"
              href="#collection"
              onClick={() => chooseCategory("All candles")}
            >
              Find your little light <ArrowRight size={18} />
            </a>
            <div className="hero-footnote">
              <span className="fine-line" /> Made by hand. Meant for the heart.
            </div>
          </div>
          <a
            className="hero-scroll"
            href="#collection"
            aria-label="Explore the candle collection"
          >
            <ArrowDown size={18} />
          </a>
          <span className="hero-caption">THE ART OF EVERYDAY RITUALS / 01</span>
        </section>
        <section className="values-strip" aria-label="Our candle values">
          <span>
            <Leaf />
            Natural soy wax
          </span>
          <span>
            <Heart />
            Hand-poured with care
          </span>
          <span>
            <Flame />
            Slow, beautiful burns
          </span>
          <span>
            <Gift />
            Thoughtfully gift-ready
          </span>
        </section>
        <section className="collection section-container" id="collection">
          <div className="collection-heading">
            <div>
              <span className="eyebrow">LITTLE FLAMES, BIG FEELINGS</span>
              <h2>
                Find a scent that <em>feels like you.</em>
              </h2>
            </div>
            <p>
              For quiet mornings, cosy corners,
              <br />
              and everything in between.
            </p>
          </div>
          <div className="collection-toolbar">
            <div
              className="category-tabs"
              role="group"
              aria-label="Filter by collection"
            >
              {categories.map((item) => (
                <button
                  key={item}
                  className={
                    category === item ? "category-tab selected" : "category-tab"
                  }
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item === "All candles" && <Sparkles size={14} />}
                  {item}
                  {item === "Gift Sets" && <Gift size={14} />}
                </button>
              ))}
            </div>
            <label className="sort-control">
              <ArrowDownUp size={14} />
              <select
                aria-label="Sort candles"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="name">Name: A to Z</option>
              </select>
              <ChevronDown size={13} />
            </label>
          </div>
          <div className="results-line">
            <span>
              {loading
                ? "Gathering a little light..."
                : `${filtered.length} thoughtfully crafted ${filtered.length === 1 ? "candle" : "candles"}`}
            </span>
            {search && (
              <button className="clear-search" onClick={() => setSearch("")}>
                Clear "{search}" <X size={13} />
              </button>
            )}
            <span className="collection-note">
              <span /> Good things are made slowly.
            </span>
          </div>
          {error ? (
            <div className="empty-state">
              <Flame size={30} />
              <h3>A little pause in the glow.</h3>
              <p>{error}</p>
              <button className="button button-primary" onClick={reload}>
                Try again <ArrowRight size={16} />
              </button>
            </div>
          ) : loading ? (
            <div className="product-grid" aria-busy="true">
              {[1, 2, 3, 4].map((item) => (
                <div className="product-skeleton" key={item}>
                  <div />
                  <span />
                  <span />
                </div>
              ))}
            </div>
          ) : filtered.length ? (
            <div className="product-grid">
              {filtered.map((product, index) => (
                <article
                  className="product-card"
                  key={product.id}
                  style={{ animationDelay: `${Math.min(index, 5) * 65}ms` }}
                >
                  <button
                    className="product-image-button"
                    onClick={() => setSelected(product)}
                    aria-label={`View ${product.name}`}
                  >
                    <img
                      src={imageSource(product.image)}
                      alt={product.name}
                      loading="lazy"
                    />
                    {product.badge && (
                      <span className="product-badge">{product.badge}</span>
                    )}
                    {!product.available && (
                      <span className="stock-badge">Currently unavailable</span>
                    )}
                    <span className="product-quick-view">
                      A closer look <ArrowUpRightIcon />
                    </span>
                  </button>
                  <div className="product-meta">
                    <span>{product.category} collection</span>
                    <span>{product.weight}</span>
                  </div>
                  <div className="product-title-row">
                    <button onClick={() => setSelected(product)}>
                      <h3>{product.name}</h3>
                    </button>
                    <span>{money(product.price)}</span>
                  </div>
                  <p className="product-scent">{product.scent}</p>
                  <button
                    className="product-discover"
                    onClick={() => setSelected(product)}
                  >
                    Discover the scent <ArrowRight size={15} />
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Search size={30} />
              <h3>No candles found.</h3>
              <p>Try a different fragrance or explore the full collection.</p>
              <button
                className="button button-outline"
                onClick={() => {
                  setSearch("");
                  setCategory("All candles");
                }}
              >
                Explore all candles <ArrowRight size={16} />
              </button>
            </div>
          )}
        </section>
        <section className="story-section" id="story">
          <div className="story-photo">
            <img
              src={imageSource("c8.webp")}
              alt="Artisan candles arranged with care"
              loading="lazy"
            />
            <span>POURED WITH PURPOSE.</span>
          </div>
          <div className="story-copy">
            <Flower2 size={29} strokeWidth={1.1} />
            <span className="eyebrow">THE HEART BEHIND THE FLAME</span>
            <h2>
              A little more intention.
              <br />
              <em>A little more light.</em>
            </h2>
            <p>
              Roopjyoti began with a simple feeling: the little things can
              change the way a space feels. The familiar comfort of a scent. The
              quiet company of a flame.
            </p>
            <p>
              Our candles bring that feeling home. Thoughtfully made in small
              batches, for everyday rituals and the people who make life
              beautiful.
            </p>
            <div className="story-signature">
              From our hands, to your home. <Heart size={16} />
            </div>
          </div>
        </section>
        <section className="gifting-section section-container">
          <div className="gifting-icon">
            <Gift size={31} strokeWidth={1.2} />
          </div>
          <div>
            <span className="eyebrow">SOME FEELINGS DON'T NEED WORDS</span>
            <h2>
              Say it with a <em>little light.</em>
            </h2>
            <p>
              Wedding favours, festive moments, or just because. Let's make it
              personal.
            </p>
          </div>
          <button
            className="button button-primary"
            onClick={() => setContact(true)}
          >
            Let's create something <ArrowRight size={17} />
          </button>
        </section>
      </main>
      <footer>
        <div className="footer-main section-container">
          <div>
            <Brand light />
            <p>A little light for your everyday.</p>
          </div>
          <div className="footer-links">
            <a href="#collection">Our candles</a>
            <a href="#story">Our story</a>
            <button onClick={() => setContact(true)}>
              Get in touch <ArrowUpRightIcon />
            </button>
          </div>
          <span className="footer-made">
            Thoughtfully made in India.
            <br />
            Always, with love.
          </span>
        </div>
        <div className="footer-bottom section-container">
          <span>© {currentYear} Roopjyoti. All rights reserved.</span>
          <span className="footer-small-flame">
            <Flame size={13} /> Keep a little light close.
          </span>
          <a href="/admin">
            <LockKeyhole size={12} /> Studio login
          </a>
        </div>
      </footer>
      <ProductDetails
        product={selected}
        onClose={() => setSelected(null)}
        settings={settings}
      />
      <Modal
        open={contact}
        onOpenChange={setContact}
        title="Let's make something lovely"
        description="Contact Roopjyoti about candles, gifting, and custom orders."
        className="contact-dialog"
      >
        <Flower2 size={35} strokeWidth={1.1} />
        <span className="eyebrow">A CONVERSATION STARTS SOMETHING LOVELY</span>
        <h2>
          Let's make a<br />
          <em>little magic.</em>
        </h2>
        <p>
          A candle you've had your eye on? A thoughtful gift? Something made
          just for you? We'd love to hear.
        </p>
        <EnquiryLinks settings={settings} />
      </Modal>
    </>
  );
}

function ArrowUpRightIcon() {
  return <ArrowRight size={15} className="arrow-up-right" />;
}

function ProductForm({
  product,
  onSave,
  onCancel,
}: {
  product: Product | null;
  onSave: (product: Product) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<Omit<Product, "id">>(
    product || blankProduct,
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const images = [form.image, ...(form.images ?? [])].filter(Boolean);
  function field<Key extends keyof typeof form>(
    key: Key,
    value: (typeof form)[Key],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  function setImages(next: string[]) {
    setForm((current) => ({ ...current, image: next[0] ?? "", images: next.slice(1) }));
  }
  async function uploadImages(files: FileList | null) {
    if (!files?.length) return;
    if (images.length + files.length > 10) {
      setError("A product can have up to 10 images.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      for (const file of Array.from(files)) {
        const uploaded = await api<{ url: string }>("/admin/images", {
          method: "POST",
          headers: { "Content-Type": "application/octet-stream" },
          body: file,
        });
        setForm((current) => current.image
          ? { ...current, images: [...(current.images ?? []), uploaded.url] }
          : { ...current, image: uploaded.url });
      }
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setUploading(false);
    }
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!form.image) {
      setError("Add at least one product image.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const saved = await api<Product>(
        product ? `/products/${product.id}` : "/products",
        { method: product ? "PUT" : "POST", body: JSON.stringify(form) },
      );
      onSave(saved);
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <form className="product-form" onSubmit={submit}>
      <span className="eyebrow">THE ROOPJYOTI STUDIO</span>
      <h2>{product ? "Edit your candle" : "A new little light"}</h2>
      <div className="form-grid">
        <label>
          Product name
          <input
            required
            maxLength={100}
            value={form.name}
            onChange={(event) => field("name", event.target.value)}
            placeholder="e.g. Rose Reverie"
          />
        </label>
        <label>
          Collection
          <select
            value={form.category}
            onChange={(event) =>
              field("category", event.target.value as Category)
            }
          >
            {categories.slice(1).map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          Price (INR)
          <input
            type="number"
            required
            min={1}
            max={1000000}
            step={1}
            value={form.price}
            onChange={(event) => field("price", Number(event.target.value))}
          />
        </label>
        <label>
          Fragrance notes
          <input
            required
            maxLength={120}
            value={form.scent}
            onChange={(event) => field("scent", event.target.value)}
            placeholder="Rose petals & white musk"
          />
        </label>
        <label className="full-width">
          Description
          <textarea
            required
            maxLength={3000}
            rows={4}
            value={form.description}
            onChange={(event) => field("description", event.target.value)}
          />
        </label>
        <div className="full-width product-images-field">
          <span>Product images</span>
          <div className="image-inputs">
            <label className="button button-outline image-upload">
              <Upload size={16} /> {uploading ? "Uploading..." : "Upload images"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={uploading || saving}
                onChange={(event) => {
                  void uploadImages(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>
            <select
              aria-label="Add a bundled image"
              value=""
              disabled={uploading || saving || images.length >= 10}
              onChange={(event) => {
                if (event.target.value && !images.includes(event.target.value)) setImages([...images, event.target.value]);
              }}
            >
              <option value="">Add a bundled image</option>
              {imageOptions.filter((image) => !images.includes(image)).map((image) => <option key={image} value={image}>{image}</option>)}
            </select>
          </div>
          <div className="form-image-list">
            {images.map((image, index) => (
              <div className="form-image-item" key={`${image}-${index}`}>
                <img className="form-image-preview" src={imageSource(image)} alt={`Product image ${index + 1}`} />
                {index === 0 ? <span className="image-cover-label">Cover</span> : (
                  <button type="button" className="image-cover-button" disabled={uploading || saving} onClick={() => setImages([image, ...images.filter((_, position) => position !== index)])}>Set cover</button>
                )}
                <button type="button" className="image-remove" aria-label={`Remove image ${index + 1}`} title="Remove image" disabled={uploading || saving} onClick={() => setImages(images.filter((_, position) => position !== index))}><X size={15} /></button>
              </div>
            ))}
          </div>
          <small>JPEG, PNG or WebP, up to 5 MB each. Maximum 10 images.</small>
        </div>
        <label>
          Weight
          <input
            required
            maxLength={40}
            value={form.weight}
            onChange={(event) => field("weight", event.target.value)}
          />
        </label>
        <label>
          Burn time
          <input
            required
            maxLength={40}
            value={form.burn_time}
            onChange={(event) => field("burn_time", event.target.value)}
          />
        </label>
        <label>
          Badge (optional)
          <input
            maxLength={30}
            value={form.badge}
            onChange={(event) => field("badge", event.target.value)}
            placeholder="e.g. Bestseller"
          />
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={form.available}
            onChange={(event) => field("available", event.target.checked)}
          />
          Available for enquiries
        </label>
      </div>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button
          type="button"
          className="button button-outline"
          onClick={onCancel}
          disabled={saving || uploading}
        >
          Cancel
        </button>
        <button
          className="button button-primary"
          type="submit"
          disabled={saving || uploading}
        >
          {saving ? (
            <LoaderCircle size={17} className="spin" />
          ) : (
            <Check size={17} />
          )}
          {saving ? "Saving..." : "Save product"}
        </button>
      </div>
    </form>
  );
}

function Admin({
  products,
  reload,
  loading,
  error,
}: {
  products: Product[];
  reload: () => void;
  loading: boolean;
  error: string;
}) {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [query, setQuery] = useState("");
  useEffect(() => {
    api("/admin/session")
      .then(() => setAuthenticated(true))
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);
  async function login(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await api("/admin/login", {
        method: "POST",
        body: JSON.stringify({ password }),
      });
      setAuthenticated(true);
      setPassword("");
    } catch (failure) {
      setMessage((failure as Error).message);
    } finally {
      setBusy(false);
    }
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
  const shown = products.filter((product) =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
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
        <main className="login-wrap">
          <div className="login-mark">
            <LockKeyhole size={25} strokeWidth={1.3} />
          </div>
          <span className="eyebrow">A LITTLE SPACE TO CREATE</span>
          <h1>The Roopjyoti Studio</h1>
          <p>Welcome back. Let's bring a little light to the collection.</p>
          <form onSubmit={login}>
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
            <span>{shown.length} products</span>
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
                            onClick={() => {
                              setEditing(product);
                              setFormOpen(true);
                            }}
                          >
                            <Pencil size={17} />
                          </button>
                          <button
                            className="icon-button danger"
                            aria-label={`Delete ${product.name}`}
                            title="Delete product"
                            onClick={() => setDeleting(product)}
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
                  <h3>
                    {query
                      ? "No matching products."
                      : "Your first little light starts here."}
                  </h3>
                  <p>
                    {query
                      ? "Try another search."
                      : "Add a candle to begin your collection."}
                  </p>
                </div>
              )}
            </div>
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
  function loadProducts() {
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
        if (active) setError("The collection is unavailable right now. Please try again shortly.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    initialRequests.current.settings
      .then((result) => {
        if (active) setSettings(result);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);
  return location.pathname.replace(/\/$/, "") === "/admin" ? (
    <Admin
      products={products}
      reload={loadProducts}
      loading={loading}
      error={error}
    />
  ) : (
    <Storefront
      products={products}
      loading={loading}
      error={error}
      reload={loadProducts}
      settings={settings}
    />
  );
}

export default App;
