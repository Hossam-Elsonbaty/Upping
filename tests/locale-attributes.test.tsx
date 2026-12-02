import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { renderToStaticMarkup } from "react-dom/server";
import { Navbar } from "@/components/layout/Navbar";
import { getLocaleDocumentAttributes } from "@/lib/i18n/documentAttributes";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { makeStore } from "@/store";

const navigation = vi.hoisted(() => ({
  pathname: "/en/shop",
  query: "category=Lips",
  push: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useSearchParams: () => new URLSearchParams(navigation.query),
  useRouter: () => ({ push: navigation.push }),
}));

describe("language switch", () => {
  it("server-renders the correct language and direction for each locale", () => {
    for (const [locale, direction] of [["ar", "rtl"], ["en", "ltr"]] as const) {
      const markup = renderToStaticMarkup(
        <html {...getLocaleDocumentAttributes(locale)}>
          <body />
        </html>,
      );
      expect(markup).toContain(`<html lang="${locale}" dir="${direction}">`);
    }
  });

  it("switches language and preserves the current route and query", async () => {
    const dictionary = await getDictionary("en");
    const store = makeStore();
    window.history.replaceState({}, "", "/en/shop?category=Lips");
    render(
      <Provider store={store}>
        <Navbar locale="en" dictionary={dictionary} />
      </Provider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Switch language/ }));
    expect(navigation.push).toHaveBeenCalledWith("/ar/shop?category=Lips");
  });
});
