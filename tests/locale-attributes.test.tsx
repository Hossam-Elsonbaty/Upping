import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { LocaleAttributes } from "@/components/layout/LocaleAttributes";
import { Navbar } from "@/components/layout/Navbar";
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

describe("LocaleAttributes", () => {
  it("sets the document direction and language for Arabic and English", async () => {
    const { rerender } = render(<LocaleAttributes locale="ar" />);
    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute("lang", "ar");
      expect(document.documentElement).toHaveAttribute("dir", "rtl");
    });
    rerender(<LocaleAttributes locale="en" />);
    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute("lang", "en");
      expect(document.documentElement).toHaveAttribute("dir", "ltr");
    });
  });

  it("switches language, preserves the route, and changes document direction", async () => {
    const dictionary = await getDictionary("en");
    const store = makeStore();
    const { rerender } = render(
      <Provider store={store}>
        <Navbar locale="en" dictionary={dictionary} />
        <LocaleAttributes locale="en" />
      </Provider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /AR/ }));
    expect(navigation.push).toHaveBeenCalledWith("/ar/shop?category=Lips");

    navigation.pathname = "/ar/shop";
    navigation.query = "category=Lips";
    rerender(
      <Provider store={store}>
        <Navbar locale="ar" dictionary={dictionary} />
        <LocaleAttributes locale="ar" />
      </Provider>,
    );
    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute("lang", "ar");
      expect(document.documentElement).toHaveAttribute("dir", "rtl");
    });

    navigation.pathname = "/en/shop";
    navigation.query = "category=Lips";
    navigation.push.mockClear();
  });
});
