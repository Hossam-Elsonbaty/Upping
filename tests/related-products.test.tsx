import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { makeStore } from "@/store";
import { RelatedProducts } from "@/components/product/RelatedProducts";
import { ToastProvider } from "@/components/ui/ToastViewport";
import englishDictionary from "@/messages/en.json";
import arabicDictionary from "@/messages/ar.json";
import { products } from "@/mocks/products";

describe("RelatedProducts", () => {
  it("renders a localized heading and lets shoppers add a selected size to the bag", () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <ToastProvider locale="en" dictionary={englishDictionary}>
          <RelatedProducts products={[products[0]]} locale="en" dictionary={englishDictionary} />
        </ToastProvider>
      </Provider>,
    );

    expect(screen.getByRole("heading", { name: "You may also like" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Select size Full size" }));
    fireEvent.click(screen.getByRole("button", { name: "Add Velvet Lip Tint, Full size, EGP 720 to bag" }));

    expect(store.getState().cart.items).toMatchObject([
      { productId: products[0].id, size: "Full size", sizeId: "full-size", price: 720, quantity: 1 },
    ]);
  });

  it("uses the Arabic recommendation heading and size labels", () => {
    render(
      <Provider store={makeStore()}>
        <ToastProvider locale="ar" dictionary={arabicDictionary}>
          <RelatedProducts products={[products[0]]} locale="ar" dictionary={arabicDictionary} />
        </ToastProvider>
      </Provider>,
    );

    expect(screen.getByRole("heading", { name: "قد يعجبك أيضاً" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "اختيار الحجم 3.5 مل" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "أضيفي صبغة شفاه مخملية، 3.5 مل، بسعر 540 ج.م إلى الحقيبة" })).toBeInTheDocument();
  });
});
