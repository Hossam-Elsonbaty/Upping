"use client";

import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { ShopDropdown } from "@/components/shop/ShopDropdown";

type CollectionKind = "offers" | "best-sellers";

export function CollectionSort({
  locale,
  collection,
  sort,
  dictionary,
}: {
  locale: Locale;
  collection: CollectionKind;
  sort: string;
  dictionary: Dictionary;
}) {
  const [open, setOpen] = useState(false);
  const defaultSort = collection === "offers" ? "discount" : "sales";
  const options = [
    { value: "discount", label: dictionary.collection.discountSort },
    { value: "sales", label: dictionary.collection.salesSort },
    { value: "newest", label: dictionary.collection.newestSort },
    { value: "price-low", label: dictionary.collection.priceLowSort },
    { value: "price-high", label: dictionary.collection.priceHighSort },
    { value: "rating", label: dictionary.collection.ratingSort },
  ];
  const selected = options.find((option) => option.value === sort) ?? options.find((option) => option.value === defaultSort)!;

  return (
    <ShopDropdown
      label={dictionary.shop.sort}
      value={selected.label}
      open={open}
      onOpenChange={setOpen}
      listbox
      panelLabel={dictionary.shop.sort}
    >
      {options.map((option) => (
        <Link
          key={option.value}
          href={`/${locale}/${collection}?sort=${option.value}`}
          role="option"
          aria-selected={sort === option.value}
          tabIndex={-1}
          className="flex min-h-10 items-center justify-between rounded-xl px-3 text-start text-sm hover:bg-green-50 focus-visible:bg-green-50"
        >
          {option.label}{sort === option.value ? <span aria-hidden="true">✓</span> : null}
        </Link>
      ))}
    </ShopDropdown>
  );
}
