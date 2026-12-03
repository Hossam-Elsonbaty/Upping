import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ReviewCarousel } from "@/components/ui/ReviewCarousel";

describe("ReviewCarousel", () => {
  it("renders review product images and carousel controls", () => {
    render(
      <ReviewCarousel
        locale="en"
        label="Customer reviews"
        items={[
          {
            name: "Sara",
            review: "Fast delivery and lovely packaging.",
            image: "/images/lips.webp",
            productName: "Velvet Lip Tint",
            verifiedLabel: "Verified buyer",
          },
        ]}
      />,
    );

    expect(screen.getByRole("region", { name: "Customer reviews" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Velvet Lip Tint product used in this review" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous review" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next review" })).toBeInTheDocument();
  });

  it("supports four review cards across on large screens", () => {
    render(
      <ReviewCarousel
        locale="en"
        label="Product reviews"
        cardsPerView={4}
        items={[
          { name: "Sara", review: "Lovely product.", image: "/images/lips.webp", verifiedLabel: "Verified buyer" },
          { name: "Nour", review: "Would buy again.", image: "/images/lips.webp", verifiedLabel: "Verified buyer" },
        ]}
      />,
    );

    const cards = screen.getByRole("region", { name: "Product reviews" }).querySelectorAll("article");
    expect(cards).toHaveLength(2);
    cards.forEach((card) => expect(card).toHaveClass("xl:w-[calc((100%-36px)/4)]"));
  });

  it("centers the navigation and moves to the selected review", () => {
    const scrollIntoView = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: scrollIntoView,
    });

    const { container } = render(
      <ReviewCarousel
        locale="en"
        label="Product reviews"
        items={[
          { name: "Sara", review: "Lovely product.", image: "/images/lips.webp", verifiedLabel: "Verified buyer" },
          { name: "Nour", review: "Would buy again.", image: "/images/lips.webp", verifiedLabel: "Verified buyer" },
        ]}
      />,
    );

    const localScreen = within(container);
    const controls = localScreen.getByRole("button", { name: "Previous review" }).parentElement?.parentElement;
    expect(controls).toHaveClass("justify-center");
    fireEvent.click(localScreen.getByRole("button", { name: "Next review" }));

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "nearest", inline: "start" });
    expect(localScreen.getByRole("button", { name: "Show review 2" })).toHaveAttribute("aria-current", "true");
    expect(scrollIntoView.mock.contexts[0]).toBe(container.querySelectorAll("article")[1]);
  });
});
