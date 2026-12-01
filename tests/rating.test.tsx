import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Rating } from "@/components/ui/Rating";

describe("Rating", () => {
  it("exposes a localized accessible rating description", () => {
    const { container } = render(<Rating value={4.8} count={1284} locale="en" />);
    expect(container.firstChild).toHaveAttribute("aria-label", "4.8 out of 5, 1284 reviews");
    expect(screen.getByText("4.8")).toBeInTheDocument();
    expect(screen.getByText("(1,284)")).toBeInTheDocument();
  });
});
