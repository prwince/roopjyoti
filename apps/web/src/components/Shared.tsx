import { useState } from "react";
import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowRight,
  Clock3,
  Flame,
  Flower2,
  Leaf,
  Mail,
  MessageCircle,
  Weight,
  X,
} from "lucide-react";
import { imageSource, money } from "../lib/catalog";
import type { Product, Settings } from "../lib/catalog";

export function Modal({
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

export function Brand({ light = false }: { light?: boolean }) {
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
        <span className="brand-caption">SCENTED CANDLES</span>
      </span>
    </a>
  );
}

export function EnquiryLinks({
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

export function ProductDetails({
  product,
  onClose,
  settings,
}: {
  product: Product | null;
  onClose: () => void;
  settings: Settings;
}) {
  const [selection, setSelection] = useState<{
    productId: string;
    image: string;
  } | null>(null);
  const images = product ? [product.image, ...(product.images ?? [])] : [];
  const selectedImage =
    selection &&
    selection.productId === product?.id &&
    images.includes(selection.image)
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
            <img
              className="detail-image"
              src={imageSource(selectedImage)}
              alt={product.name}
            />
            {images.length > 1 && (
              <div className="detail-thumbnails" aria-label="Product images">
                {images.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    className={image === selectedImage ? "selected" : ""}
                    aria-label={`View image ${index + 1} of ${images.length}`}
                    aria-pressed={image === selectedImage}
                    onClick={() =>
                      setSelection({ productId: product.id, image })
                    }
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

export function ArrowUpRightIcon() {
  return <ArrowRight size={15} className="arrow-up-right" />;
}

export function ContactDialog({
  open,
  onOpenChange,
  settings,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: Settings;
}) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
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
        A candle you've had your eye on? A thoughtful gift? Something made just
        for you? We'd love to hear.
      </p>
      <EnquiryLinks settings={settings} />
    </Modal>
  );
}
