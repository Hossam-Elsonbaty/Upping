import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { makeStore } from "@/store";
import { ProductCard } from "@/components/product/ProductCard";
import { ToastProvider } from "@/components/ui/ToastViewport";
import englishDictionary from "@/messages/en.json";
import arabicDictionary from "@/messages/ar.json";
import { products } from "@/mocks/products";
import type { Product } from "@/types/product";

afterEach(cleanup);

function renderCard(product: Product, locale: "en" | "ar" = "en") {
  const store = makeStore();
  render(
    <Provider store={store}>
      <ToastProvider locale={locale} dictionary={locale === "ar" ? arabicDictionary : englishDictionary}>
        <ProductCard
          product={product}
          locale={locale}
          dictionary={locale === "ar" ? arabicDictionary : englishDictionary}
        />
      </ToastProvider>
    </Provider>,
  );
  return store;
}

describe("ProductCard", () => {
  it("updates sale pricing and adds the selected size and its price", () => {
    const store = renderCard(products[0]);

    expect(screen.getAllByRole("radio")).toHaveLength(2);
    expect(screen.getByText("EGP 540", { exact: true })).toBeInTheDocument();
    expect(screen.getByText("-25%")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Select size Full size" }));
    expect(screen.getByText("EGP 720", { exact: true })).toBeInTheDocument();
    expect(screen.getByText("EGP 900", { exact: true })).toBeInTheDocument();
    expect(screen.getByText("-20%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Add Velvet Lip Tint, Full size, EGP 720 to bag" }));
    expect(store.getState().cart.items).toMatchObject([
      { productId: "1", size: "Full size", sizeId: "full-size", price: 720, quantity: 1 },
    ]);
  });

  it("shows a single size as muted text without size chips", () => {
    renderCard(products[1]);
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.getByText("8 g")).toBeInTheDocument();
  });

  it("omits the size row when a product has no sizes", () => {
    const productWithoutSizes: Product = products[24];
    renderCard(productWithoutSizes);
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.queryByText("8 g")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add Everyday Glow Set, EGP 1,480 to bag" })).toBeEnabled();
  });

  it("shows the discount, accessible rating, and wishlist control", () => {
    const store = renderCard(products[0]);
    expect(screen.getByText("-25%")).toBeInTheDocument();
    expect(screen.getByLabelText("4.8 out of 5, 1284 reviews")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add to wishlist" }));
    expect(store.getState().wishlist).toContain(products[0].id);
    expect(screen.getByRole("button", { name: "Remove from wishlist" })).toBeInTheDocument();
  });

  it("limits visible size radios to three and links to the remaining sizes", () => {
    const productWithManySizes: Product = {
      ...products[0],
      sizes: [
        ...products[0].sizes,
        { ...products[0].sizes[0], id: "extra-size", label_en: "Extra size" },
        { ...products[0].sizes[0], id: "another-size", label_en: "Another size" },
      ],
    };
    renderCard(productWithManySizes);
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "View 1 more sizes for Velvet Lip Tint" })).toHaveTextContent("+1");
  });

  it("disables adding an out-of-stock selected size", () => {
    const outOfStockProduct: Product = {
      ...products[1],
      sizes: [{ ...products[1].sizes[0], inStock: false }],
    };
    renderCard(outOfStockProduct);
    expect(screen.getByText("Out of stock")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add Glow Cream Blush, 8 g, EGP 660 to bag" })).toBeDisabled();
  });

  it("formats Arabic prices and size labels with Latin digits", () => {
    renderCard(products[0], "ar");
    expect(screen.getByText("540 ج.م", { exact: true })).toBeInTheDocument();
    expect(screen.getByText("3.5 مل")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "اختيار الحجم الحجم الكامل" })).toBeInTheDocument();
  });
});
