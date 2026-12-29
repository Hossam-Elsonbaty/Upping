import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const css = readFileSync("src/app/globals.css", "utf8");
const palette = new Map(Array.from(css.matchAll(/--([\w-]+): #([\da-f]{6});/gi), m => [m[1], m[2]]));

function luminance(token: string) {
  const hex = palette.get(token);
  if (!hex) throw new Error("Missing palette token " + token);
  const [r, g, b] = [0, 2, 4].map(offset => {
    const c = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const pairs: Record<string, string[]> = {
  "green-900": ["sand-50", "sand-100", "white", "gold-500", "green-100"],
  "sand-100": ["green-900", "green-800"],
  "gold-500": ["green-900"],
  "gold-300": ["green-900", "green-800"],
  "gold-700": ["sand-50", "sand-100", "white"],
  "ink-2": ["sand-100"],
  muted: ["sand-100", "sand-50", "white"],
  "border-input": ["sand-50", "white", "sand-100"],
  "gold-600": ["white", "sand-50"],
  success: ["success-bg"],
  warning: ["warning-bg"],
  error: ["error-bg"],
  info: ["info-bg"],
};

for (const [foreground, backgrounds] of Object.entries(pairs)) {
  for (const background of backgrounds) {
    test(`WCAG contrast of ${foreground} on ${background}`, () => {
      const a = luminance(foreground);
      const b = luminance(background);
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      const ui = foreground === "border-input" || foreground === "gold-600";
      expect(ratio).toBeGreaterThanOrEqual(ui ? 3 : 4.5);
    });
  }
}

test("all brand tokens are available to Tailwind", () => {
  expect(palette.size).toBe(26);
  for (const key of palette.keys()) expect(css).toContain(`--color-${key}: var(--${key});`);
});
