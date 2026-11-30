import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getProduct } from "@/lib/api/products";
import { formatCurrency } from "@/lib/i18n/format";
import { Rating } from "@/components/ui/Rating";
import { PriceTag } from "@/components/ui/PriceTag";
import { ProductActions } from "@/components/product/ProductActions";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const product = await getProduct(slug);
  if (!product) return {};
  return { title: locale === "ar" ? product.name_ar : product.name_en, description: locale === "ar" ? product.description_ar : product.description_en };
}

export default async function ProductPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const [product, dictionary] = await Promise.all([getProduct(slug), getDictionary(locale)]);
  if (!product) notFound();
  const name = locale === "ar" ? product.name_ar : product.name_en;
  const description = locale === "ar" ? product.description_ar : product.description_en;

  return (
    <div className="container-shell py-6 md:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context":"https://schema.org",
        "@type":"Product",
        name,
        description,
        image: product.images,
        offers: { "@type":"Offer", priceCurrency:"USD", price:product.price, availability:product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
        aggregateRating: { "@type":"AggregateRating", ratingValue:product.rating, reviewCount:product.reviewCount },
      }) }} />
      <div className="grid gap-8 md:grid-cols-2">
        <section aria-label={name}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-blush">
            <Image src={product.images[0]} alt={name} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          </div>
          <div className="mt-3 flex gap-3">
            {[0,1,2].map((item) => <div key={item} className="relative aspect-square w-20 overflow-hidden rounded-2xl border border-border"><Image src={product.images[0]} alt={`${name} ${item + 1}`} fill sizes="80px" className="object-cover" /></div>)}
          </div>
        </section>
        <section className="md:sticky md:top-24 md:self-start">
          {product.badges[0] ? <span className="mb-3 inline-block rounded-full bg-blush px-3 py-1 text-xs font-bold text-primary">{product.badges[0]}</span> : null}
          <h1 className="text-3xl font-bold">{name}</h1>
          <div className="mt-3"><Rating value={product.rating} count={product.reviewCount} locale={locale} /></div>
          <div className="mt-5"><PriceTag price={product.price} compareAtPrice={product.compareAtPrice} locale={locale} /></div>
          <p className="mt-5 text-sm leading-7 text-muted">{description}</p>
          <p className="mt-3 text-xs font-semibold text-success">● {dictionary.product.inStock}</p>
          <div className="mt-7"><ProductActions product={product} locale={locale} dictionary={dictionary} /></div>
          <section className="mt-8 border-t border-border pt-6"><h2 className="font-bold">{dictionary.product.ingredients}</h2><ul className="mt-3 flex flex-wrap gap-2">{product.ingredients.map((ingredient) => <li key={ingredient} className="rounded-full bg-blush px-3 py-2 text-xs">{ingredient}</li>)}</ul></section>
          <section className="mt-8 border-t border-border pt-6"><h2 className="font-bold">{dictionary.product.reviews}</h2><p className="mt-3 text-sm text-muted">{product.reviewCount.toLocaleString(locale)} {dictionary.product.reviews.toLowerCase()}</p></section>
        </section>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-cream p-3 md:hidden">
        <button type="button" className="min-h-12 w-full rounded-full bg-primary px-5 text-sm font-bold text-white">{dictionary.product.add} · {formatCurrency(product.price, locale)}</button>
      </div>
    </div>
  );
}
