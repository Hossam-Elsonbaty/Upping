import { Input } from "@/components/ui/Input";
import type { StoreSchema } from "@/lib/api/client";
import type { Locale } from "@/lib/i18n/config";

export function formText(data: FormData, name: string) {
  return String(data.get(name) ?? "").trim();
}

export function readAddress(data: FormData): StoreSchema<"AddressFields"> {
  return {
    fullName: formText(data, "fullName"), phone: formText(data, "phone"),
    governorate: formText(data, "governorate"), city: formText(data, "city"),
    street: formText(data, "street"), building: formText(data, "building"),
    apartment: formText(data, "apartment"), notes: formText(data, "addressNotes"),
  };
}

export function isEgyptianPhone(input: string) {
  const number = input.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x6f0)).replace(/[\s()-]/g, "");
  return /^(?:0|\+20|0020|20)1[0125]\d{8}$/.test(number);
}

export function AddressFields({ locale, initial, phoneError }: {
  locale: Locale; initial?: Partial<StoreSchema<"AddressFields">>; phoneError?: string;
}) {
  const ar = locale === "ar";
  const fields = [
    ["fullName", ar ? "الاسم الكامل" : "Full name", "name", true],
    ["phone", ar ? "الهاتف المحمول" : "Mobile phone", "tel", true],
    ["governorate", ar ? "المحافظة" : "Governorate", "address-level1", true],
    ["city", ar ? "المدينة أو المنطقة" : "City or district", "address-level2", true],
    ["street", ar ? "الشارع" : "Street", "address-line1", true],
    ["building", ar ? "المبنى" : "Building", "address-line2", true],
    ["apartment", ar ? "الشقة" : "Apartment", "address-line3", false],
    ["addressNotes", ar ? "علامة مميزة" : "Landmark", "off", false],
  ] as const;
  return <div className="grid gap-3 sm:grid-cols-2">{fields.map(([name, label, autoComplete, required]) =>
    <Input key={name} id={name} name={name} label={label} type={name === "phone" ? "tel" : "text"}
      required={required} autoComplete={autoComplete} defaultValue={initial?.[name === "addressNotes" ? "notes" : name] ?? ""}
      error={name === "phone" ? phoneError : undefined} />)}</div>;
}
