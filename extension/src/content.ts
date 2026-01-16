import { extractWalmartRecord, PriceRecord } from "./sites/walmart";

const STORAGE_KEY = "price-tracker:history:v1";

// frequency: each 5 minutes
const MIN_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

// bind setTimeout to avoid weird overwritten globals
const _setTimeout = globalThis.setTimeout.bind(globalThis);

function isWalmartProductPage(): boolean {
  // 你之后可以更严格：比如 url 包含 /ip/
  return location.hostname.includes("walmart.com");
}

function readHistory(): PriceRecord[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (e) {
    console.warn("[PriceTracker] readHistory parse failed, fallback []", e);
    return [];
  }
}

function writeHistory(records: PriceRecord[]) {
  // 这里如果未来想更稳可以加 try/catch
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function shouldAppend(history: PriceRecord[], rec: PriceRecord): boolean {
  // 找到同一个 url 的最后一条记录
  const last = [...history].reverse().find((r) => r.url === rec.url);
  if (!last) return true;

  // 太频繁不记录
  if (rec.ts - last.ts < MIN_INTERVAL_MS) return false;

  // 价格没变不记录
  if (rec.price === last.price) return false;

  return true;
}

/**
 * Wait until the page is ready and we can extract the record.
 * Walmart 页面是动态渲染的，所以需要轮询等一下。
 */
async function waitForRecord(timeoutMs = 15_000): Promise<PriceRecord | null> {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    // ⚠️ 这里最关键：extractWalmartRecord 必须是 function
    const rec = extractWalmartRecord();
    if (rec) return rec;

    await new Promise<void>((resolve) => _setTimeout(resolve, 300));
  }

  return null;
}

async function main() {
  console.log("[PriceTracker] content script loaded:", location.href);

  if (!isWalmartProductPage()) {
    console.log("[PriceTracker] not walmart product page, exit");
    return;
  }

  // 等待抓到记录
  const rec = await waitForRecord();
  if (!rec) {
    console.log("[PriceTracker] record not ready (timeout), exit");
    return;
  }

  console.log("[PriceTracker] extracted:", rec);

  const history = readHistory();

  if (shouldAppend(history, rec)) {
    history.push(rec);
    writeHistory(history);
    console.log("[PriceTracker] saved:", rec);
  } else {
    console.log("[PriceTracker] skipped (duplicate/too soon):", rec);
  }
}

// ⚠️ 不用 main().catch(...)，避免奇怪的 bundle 情况
(async () => {
  try {
    await main();
  } catch (e) {
    console.error("[PriceTracker] error raw:", e);
    console.error("[PriceTracker] error message:", (e as any)?.message ?? e);
    console.error(
      "[PriceTracker] error stack:",
      (e as any)?.stack ?? "no stack"
    );
  }
})();

console.log("=== CONTENT SCRIPT LOADED v1 ===");

function startPolling() {
  const tick = async () => {
    try {
      await main();
    } catch (e) {
      console.error("[PriceTracker] poll error:", e);
    }
    _setTimeout(tick, MIN_INTERVAL_MS);
  };

  _setTimeout(tick, MIN_INTERVAL_MS);
}

startPolling();
