import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowDownUp,
  ArrowRight,
  ChevronDown,
  Flame,
  Flower2,
  Gift,
  Heart,
  Leaf,
  Menu,
  Search,
  Sparkles,
  X,
  LockKeyhole,
} from "lucide-react";
import {
  categories,
  currentYear,
  heroImage,
  imageSource,
  money,
} from "../lib/catalog";
import type { Product, Settings } from "../lib/catalog";
import {
  ArrowUpRightIcon,
  Brand,
  ContactDialog,
  ProductDetails,
} from "./Shared";

type StorefrontProps = {
  products: Product[];
  loading: boolean;
  error: string;
  reload: () => void;
  settings: Settings;
};

function Announcement() {
  return (
    <div className="announcement">
      <span>A little light. A little love. A moment that&apos;s yours.</span>
      <Flower2 size={13} />
      <span>Hand-poured in India</span>
    </div>
  );
}

function StoreHeader({
  mobileMenu,
  setMobileMenu,
  searchOpen,
  setSearchOpen,
  search,
  setSearch,
  onContact,
  onCategory,
}: {
  mobileMenu: boolean;
  setMobileMenu: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  search: string;
  setSearch: (value: string) => void;
  onContact: () => void;
  onCategory: (category: string) => void;
}) {
  const searchRef = useRef<HTMLInputElement>(null);

  return (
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
            onClick={() => onCategory("All candles")}
          >
            Our candles <ChevronDown size={13} />
          </a>
          <a href="#story" onClick={() => setMobileMenu(false)}>
            Our story
          </a>
          <a href="#collection" onClick={() => onCategory("Gift Sets")}>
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
          <button className="header-contact" onClick={onContact}>
            Let&apos;s talk <ArrowRight size={16} />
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
  );
}

function Hero({ onCategory }: { onCategory: (category: string) => void }) {
  return (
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
          <br className="desktop-break" /> and the moments you want to linger
          in.
        </p>
        <a
          className="button button-light"
          href="#collection"
          onClick={() => onCategory("All candles")}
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
  );
}

function ValuesStrip() {
  return (
    <section className="values-strip" aria-label="Our candle values">
      <span>
        <Leaf /> Natural soy wax
      </span>
      <span>
        <Heart /> Hand-poured with care
      </span>
      <span>
        <Flame /> Slow, beautiful burns
      </span>
      <span>
        <Gift /> Thoughtfully gift-ready
      </span>
    </section>
  );
}

function ProductCard({
  product,
  index,
  onSelect,
}: {
  product: Product;
  index: number;
  onSelect: (product: Product) => void;
}) {
  return (
    <article
      className="product-card"
      style={{ animationDelay: `${Math.min(index, 5) * 65}ms` }}
    >
      <button
        className="product-image-button"
        onClick={() => onSelect(product)}
        aria-label={`View ${product.name}`}
      >
        <img
          src={imageSource(product.image)}
          alt={product.name}
          loading="lazy"
        />
        {product.badge && <span className="product-badge">{product.badge}</span>}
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
        <button onClick={() => onSelect(product)}>
          <h3>{product.name}</h3>
        </button>
        <span>{money(product.price)}</span>
      </div>
      <p className="product-scent">{product.scent}</p>
      <button className="product-discover" onClick={() => onSelect(product)}>
        Discover the scent <ArrowRight size={15} />
      </button>
    </article>
  );
}

function ProductGrid({
  products,
  loading,
  error,
  onRetry,
  onSelect,
  onReset,
}: {
  products: Product[];
  loading: boolean;
  error: string;
  onRetry: () => void;
  onSelect: (product: Product) => void;
  onReset: () => void;
}) {
  if (error)
    return (
      <div className="empty-state">
        <Flame size={30} />
        <h3>A little pause in the glow.</h3>
        <p>{error}</p>
        <button className="button button-primary" onClick={onRetry}>
          Try again <ArrowRight size={16} />
        </button>
      </div>
    );

  if (loading)
    return (
      <div className="product-grid" aria-busy="true">
        {[1, 2, 3, 4].map((item) => (
          <div className="product-skeleton" key={item}>
            <div />
            <span />
            <span />
          </div>
        ))}
      </div>
    );

  if (products.length)
    return (
      <div className="product-grid">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            index={index}
            onSelect={onSelect}
          />
        ))}
      </div>
    );

  return (
    <div className="empty-state">
      <Search size={30} />
      <h3>No candles found.</h3>
      <p>Try a different fragrance or explore the full collection.</p>
      <button className="button button-outline" onClick={onReset}>
        Explore all candles <ArrowRight size={16} />
      </button>
    </div>
  );
}

function Collection({
  products,
  loading,
  error,
  search,
  setSearch,
  category,
  setCategory,
  onRetry,
  onSelect,
}: {
  products: Product[];
  loading: boolean;
  error: string;
  search: string;
  setSearch: (search: string) => void;
  category: string;
  setCategory: (category: string) => void;
  onRetry: () => void;
  onSelect: (product: Product) => void;
}) {
  const [sort, setSort] = useState("featured");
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

  return (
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
              className={category === item ? "category-tab selected" : "category-tab"}
              data-category={item}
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
            Clear &quot;{search}&quot; <X size={13} />
          </button>
        )}
        <span className="collection-note">
          <span /> Good things are made slowly.
        </span>
      </div>
      <ProductGrid
        products={filtered}
        loading={loading}
        error={error}
        onRetry={onRetry}
        onSelect={onSelect}
        onReset={() => {
          setSearch("");
          setCategory("All candles");
        }}
      />
    </section>
  );
}

function StorySection() {
  return (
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
          Roopjyoti began with a simple feeling: the little things can change
          the way a space feels. The familiar comfort of a scent. The quiet
          company of a flame.
        </p>
        <p>
          Our candles bring that feeling home. Thoughtfully made in small
          batches, for everyday rituals and the people who make life beautiful.
        </p>
        <div className="story-signature">
          From our hands, to your home. <Heart size={16} />
        </div>
      </div>
    </section>
  );
}

function GiftingSection({ onContact }: { onContact: () => void }) {
  return (
    <section className="gifting-section section-container">
      <div className="gifting-icon">
        <Gift size={31} strokeWidth={1.2} />
      </div>
      <div>
        <span className="eyebrow">SOME FEELINGS DON&apos;T NEED WORDS</span>
        <h2>
          Say it with a <em>little light.</em>
        </h2>
        <p>
          Wedding favours, festive moments, or just because. Let&apos;s make it
          personal.
        </p>
      </div>
      <button className="button button-primary" onClick={onContact}>
        Let&apos;s create something <ArrowRight size={17} />
      </button>
    </section>
  );
}

function StoreFooter({ onContact }: { onContact: () => void }) {
  return (
    <footer>
      <div className="footer-main section-container">
        <div>
          <Brand light />
          <p>A little light for your everyday.</p>
        </div>
        <div className="footer-links">
          <a href="#collection">Our candles</a>
          <a href="#story">Our story</a>
          <button onClick={onContact}>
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
  );
}

export function Storefront({
  products,
  loading,
  error,
  reload,
  settings,
}: StorefrontProps) {
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [category, setCategory] = useState("All candles");
  const [selected, setSelected] = useState<Product | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [contact, setContact] = useState(false);

  function chooseCategory(category: string) {
    setCategory(category);
    document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
    setMobileMenu(false);
  }

  return (
    <>
      <Announcement />
      <StoreHeader
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
        searchOpen={searchOpen}
        setSearchOpen={setSearchOpen}
        search={search}
        setSearch={setSearch}
        onContact={() => setContact(true)}
        onCategory={chooseCategory}
      />
      <main>
        <Hero onCategory={chooseCategory} />
        <ValuesStrip />
        <Collection
          products={products}
          loading={loading}
          error={error}
          search={search}
          setSearch={setSearch}
          category={category}
          setCategory={setCategory}
          onRetry={reload}
          onSelect={setSelected}
        />
        <StorySection />
        <GiftingSection onContact={() => setContact(true)} />
      </main>
      <StoreFooter onContact={() => setContact(true)} />
      <ProductDetails
        product={selected}
        onClose={() => setSelected(null)}
        settings={settings}
      />
      <ContactDialog
        open={contact}
        onOpenChange={setContact}
        settings={settings}
      />
    </>
  );
}