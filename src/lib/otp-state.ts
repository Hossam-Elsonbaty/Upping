type OtpPurpose = "verification" | "password_reset";

function key(purpose: OtpPurpose, email: string) {
  return `upping-otp-${purpose}:${email.toLowerCase()}`;
}

export function startOtpCooldown(purpose: OtpPurpose, email: string) {
  const until = Date.now() + 60_000;
  try { sessionStorage.setItem(key(purpose, email), String(until)); } catch {}
  return until;
}

export function readOtpCooldown(purpose: OtpPurpose, email: string) {
  try { return Number(sessionStorage.getItem(key(purpose, email))) || 0; }
  catch { return 0; }
}

export function clearOtpCooldown(purpose: OtpPurpose, email: string) {
  try { sessionStorage.removeItem(key(purpose, email)); } catch {}
}
