import { useState } from "react";
import type { FormEvent } from "react";
import { Check, LoaderCircle, Upload, X } from "lucide-react";
import {
  api,
  blankProduct,
  categories,
  imageOptions,
  imageSource,
} from "../lib/catalog";
import type { Category, Product } from "../lib/catalog";

export function ProductForm({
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
    setForm((current) => ({
      ...current,
      image: next[0] ?? "",
      images: next.slice(1),
    }));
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
        setForm((current) =>
          current.image
            ? {
                ...current,
                images: [...(current.images ?? []), uploaded.url],
              }
            : { ...current, image: uploaded.url },
        );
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
        {
          method: product ? "PUT" : "POST",
          body: JSON.stringify(form),
        },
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
                if (event.target.value && !images.includes(event.target.value))
                  setImages([...images, event.target.value]);
              }}
            >
              <option value="">Add a bundled image</option>
              {imageOptions
                .filter((image) => !images.includes(image))
                .map((image) => (
                  <option key={image} value={image}>
                    {image}
                  </option>
                ))}
            </select>
          </div>
          <div className="form-image-list">
            {images.map((image, index) => (
              <div className="form-image-item" key={`${image}-${index}`}>
                <img
                  className="form-image-preview"
                  src={imageSource(image)}
                  alt={`Product image ${index + 1}`}
                />
                {index === 0 ? (
                  <span className="image-cover-label">Cover</span>
                ) : (
                  <button
                    type="button"
                    className="image-cover-button"
                    disabled={uploading || saving}
                    onClick={() =>
                      setImages([
                        image,
                        ...images.filter((_, position) => position !== index),
                      ])
                    }
                  >
                    Set cover
                  </button>
                )}
                <button
                  type="button"
                  className="image-remove"
                  aria-label={`Remove image ${index + 1}`}
                  title="Remove image"
                  disabled={uploading || saving}
                  onClick={() =>
                    setImages(images.filter((_, position) => position !== index))
                  }
                >
                  <X size={15} />
                </button>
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