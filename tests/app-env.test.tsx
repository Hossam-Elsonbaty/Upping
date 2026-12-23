import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { isStagingEnvironment } from "@/lib/app-env";
import robots from "@/app/robots";
import { TestEnvironmentRibbon } from "@/components/layout/TestEnvironmentRibbon";

afterEach(() => vi.unstubAllEnvs());

describe("application environments", () => {
  it("disallows all crawlers and omits the sitemap in staging", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "staging");
    expect(isStagingEnvironment()).toBe(true);
    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
    expect(renderToStaticMarkup(<TestEnvironmentRibbon />)).toContain("Test environment");
  });

  it("keeps normal crawler rules and sitemap in production", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "production");
    expect(isStagingEnvironment()).toBe(false);
    expect(String(robots().sitemap).endsWith("/sitemap.xml")).toBe(true);
    expect(robots().rules).toMatchObject({ allow: "/" });
  });

  it("defaults to production behavior when unset", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENV", "");
    expect(isStagingEnvironment()).toBe(false);
  });
});
