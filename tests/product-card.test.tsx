import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { makeStore } from "@/store";
import { ProductCard } from "@/components/product/ProductCard";
import { ToastProvider } from "@/components/ui/ToastViewport";
import dictionary from "@/messages/en.json";
import { products } from "@/mocks/products";

describe("ProductCard", () => {
  it("shows sale treatment and rating without shade swatches", () => {
    render(<Provider store={makeStore()}><ToastProvider locale="en" dictionary={dictionary}><ProductCard product={products[0]} locale="en" /></ToastProvider></Provider>);
    expect(screen.getByText("-25%")).toBeInTheDocument();
    expect(screen.getByText(/EGP\s*540/)).toBeInTheDocument();
    expect(screen.getByText(/EGP\s*720/)).toBeInTheDocument();
    expect(screen.getByLabelText("4.8 out of 5, 1284 reviews")).toBeInTheDocument();
    expect(screen.queryByText("Rose Petal")).not.toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });

  it("does not render new or cult-favorite flags on cards", () => {
    render(<Provider store={makeStore()}><ToastProvider locale="en" dictionary={dictionary}><ProductCard product={products[1]} locale="en" /></ToastProvider></Provider>);
    expect(screen.queryByText("NEW")).not.toBeInTheDocument();
    expect(screen.queryByText("CULT FAVORITE")).not.toBeInTheDocument();
  });
});
