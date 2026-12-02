import { expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ToastProvider, useToast } from "@/components/ui/ToastViewport";
import dictionary from "@/messages/en.json";

function ToastTrigger() {
  const showToast = useToast();
  return <button onClick={() => {
    showToast("wishlist-added");
    showToast("bag-added");
    showToast("wishlist-removed");
    showToast("bag-added");
  }}>Show toasts</button>;
}

it("keeps the three latest notifications and dismisses the selected toast", () => {
  render(<ToastProvider locale="en" dictionary={dictionary}><ToastTrigger /></ToastProvider>);
  fireEvent.click(screen.getByRole("button", { name: "Show toasts" }));

  const toasts = screen.getAllByRole("status");
  expect(toasts).toHaveLength(3);
  expect(screen.queryByText(dictionary.toast.addedToWishlist)).not.toBeInTheDocument();

  const removed = toasts[1];
  expect(removed).toHaveTextContent(dictionary.toast.removedFromWishlist);
  fireEvent.click(within(removed).getByRole("button", { name: dictionary.common.close }));
  expect(screen.getAllByRole("status")).toHaveLength(2);
  expect(removed).not.toBeInTheDocument();
});
