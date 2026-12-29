"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { AddressFields, formText, isEgyptianPhone, readAddress } from "@/components/checkout/address-fields";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { StoreSchema } from "@/lib/api/client";
import { storeErrorMessage } from "@/lib/api/errors";
import { deleteAddress, logout, saveAddress, updateProfile } from "@/lib/api/store";
import type { Locale } from "@/lib/i18n/config";
import { signIn, signOut } from "@/store/authSlice";
import { hydrateWishlist } from "@/store/wishlistSlice";

export function SignOutButton({ locale }: { locale: Locale }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  return <div>
    <Button variant="secondary" disabled={pending} onClick={async () => {
      setError("");
      setPending(true);
      try {
        await logout();
        dispatch(hydrateWishlist([]));
        dispatch(signOut());
        router.replace(`/${locale}/sign-in`);
        router.refresh();
      } catch (failure) {
        setError(storeErrorMessage(failure, locale));
      } finally { setPending(false); }
    }}>{locale === "ar" ? "تسجيل الخروج" : "Sign out"}</Button>
    {error && <p role="alert" className="mt-2 text-xs text-error">{error}</p>}
  </div>;
}

export function ProfileEditor({ locale, user }: { locale: Locale; user: StoreSchema<"CustomerView"> }) {
  const ar = locale === "ar";
  const dispatch = useDispatch();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  return <form className="space-y-3 rounded-2xl border border-sand-200 bg-white p-4" onSubmit={async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setMessage("");
    setError("");
    setPending(true);
    try {
      const updated = await updateProfile({
        name: formText(data, "name"), phone: formText(data, "phone"), locale, newsletter: data.has("newsletter"),
      });
      dispatch(signIn(updated));
      setMessage(ar ? "تم الحفظ" : "Profile saved");
      router.refresh();
    } catch (failure) { setError(storeErrorMessage(failure, locale)); }
    finally { setPending(false); }
  }}>
    <Input id="profile-name" name="name" label={ar ? "الاسم" : "Name"} defaultValue={user.name} required />
    <Input id="profile-phone" name="phone" label={ar ? "الهاتف" : "Phone"} type="tel" defaultValue={user.phone} />
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="newsletter" defaultChecked={user.newsletter} />
      {ar ? "أرغب في تلقي أخبار وعروض أوبينغ" : "Send me Upping news and offers"}
    </label>
    <Button type="submit" disabled={pending}>{ar ? "حفظ" : "Save"}</Button>
    {message && <p role="status" className="text-sm text-success bg-success-bg">{message}</p>}
    {error && <p role="alert" className="text-sm text-error">{error}</p>}
  </form>;
}

export function AddressBook({ locale, addresses }: { locale: Locale; addresses: StoreSchema<"AddressView">[] }) {
  const ar = locale === "ar";
  const router = useRouter();
  const [editing, setEditing] = useState<string>();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const selected = addresses.find((row) => row.id === editing);
  async function mutate(operation: () => Promise<unknown>) {
    setPending(true);
    setError("");
    try {
      await operation();
      setEditing(undefined);
      router.refresh();
    } catch (failure) { setError(storeErrorMessage(failure, locale)); }
    finally { setPending(false); }
  }
  return <section className="space-y-3">
    {addresses.map((row) => <article key={row.id} className="space-y-2 rounded-2xl border border-sand-200 bg-white p-4">
      <h2 className="font-bold">{row.label} {row.isDefault && <span className="text-xs text-muted">· {ar ? "افتراضي" : "Default"}</span>}</h2>
      <p className="text-sm">{row.street}, {row.building} · {row.city}, {row.governorate}</p>
      <div className="flex gap-4">
        <button type="button" onClick={() => setEditing(row.id)} className="min-h-9 text-sm text-green-900 underline">{ar ? "تعديل" : "Edit"}</button>
        <button type="button" disabled={pending} onClick={() => mutate(() => deleteAddress(row.id))}
          className="min-h-9 text-sm text-green-900 underline">{ar ? "حذف" : "Delete"}</button>
      </div>
    </article>)}
    {editing === undefined ? <Button variant="secondary" onClick={() => setEditing("")}>{ar ? "إضافة عنوان" : "Add address"}</Button> :
      <form key={editing} className="space-y-3 rounded-2xl border border-sand-200 bg-white p-4" onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const fields = readAddress(data);
        if (!isEgyptianPhone(fields.phone)) {
          setError(ar ? "أدخلي رقم هاتف مصري صحيح" : "Enter a valid Egyptian mobile number");
          return;
        }
        void mutate(() => saveAddress({ ...fields, label: formText(data, "label"), isDefault: data.has("default") }, selected?.id));
      }}>
        <Input id="address-label" name="label" label={ar ? "اسم العنوان" : "Address label"} defaultValue={selected?.label} required />
        <AddressFields locale={locale} initial={selected} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="default" defaultChecked={selected?.isDefault} />
          {ar ? "تعيين كعنوان افتراضي" : "Make default"}
        </label>
        <div className="flex gap-2">
          <Button type="submit" disabled={pending}>{ar ? "حفظ" : "Save"}</Button>
          <Button variant="secondary" onClick={() => setEditing(undefined)}>{ar ? "إلغاء" : "Cancel"}</Button>
        </div>
      </form>}
    {error && <p role="alert" className="text-sm text-error">{error}</p>}
  </section>;
}
