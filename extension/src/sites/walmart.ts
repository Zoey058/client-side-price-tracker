export type PriceRecord = {
  site: "walmart";
  url: string;
  title: string | null;
  price: number;
  currency: "USD";
  ts: number;
};

function parseMoney(text: string): number | null {
  const m = text.replace(/,/g, "").match(/(\d+(\.\d{2})?)/);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}

export function extractWalmartHeroPrice(): number | null {
  const el = document.querySelector(
    '[data-seo-id="hero-price"][itemprop="price"]'
  );
  if (!el) return null;
  return parseMoney(el.textContent || "");
}

export function extractWalmartRecord(): PriceRecord | null {
  const price = extractWalmartHeroPrice();
  if (price == null) return null;

  const title = document.querySelector("h1")?.textContent?.trim() || null;

  return {
    site: "walmart",
    url: location.href,
    title,
    price,
    currency: "USD",
    ts: Date.now(),
  };
}

console.log("=== WALMART MODULE LOADED v1 ===");
