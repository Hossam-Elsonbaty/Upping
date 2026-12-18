const storageKey = "upping-last-receipt";
let latestReceipt: { order: string; email: string } | undefined;

export function rememberReceipt(order: string, email: string) {
  latestReceipt = { order, email };
  try { sessionStorage.setItem(storageKey, JSON.stringify(latestReceipt)); } catch {}
}

export function receiptEmail(order: string) {
  if (latestReceipt?.order === order) return latestReceipt.email;
  try {
    const receipt = JSON.parse(sessionStorage.getItem(storageKey) || "null");
    return receipt?.order === order && typeof receipt.email === "string" ? receipt.email : "";
  } catch { return ""; }
}
