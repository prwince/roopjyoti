export type Category = "Signature" | "Botanical" | "Celebration" | "Gift Sets";

export type Product = {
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

export type Settings = { whatsapp: string; email: string };

export const categories = [
  "All candles",
  "Signature",
  "Botanical",
  "Celebration",
  "Gift Sets",
] as const;

export const currentYear = new Date().getFullYear();

export const imageOptions = Object.keys(
  import.meta.glob<string>("../assets/*.webp", {
    eager: true,
    query: "?url",
    import: "default",
  }),
).map((path) => path.split("/").pop()!);

const bundledImages = import.meta.glob<string>("../assets/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

export const imageSource = (image: string) =>
  bundledImages[`../assets/${image}`] ?? image;

export const heroImage = imageSource("c1.webp");

export const money = (price: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

export const blankProduct: Omit<Product, "id"> = {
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

export async function api<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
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