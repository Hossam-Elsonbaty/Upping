import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getProduct } from "@/lib/api/products";
import { Rating } from "@/components/ui/Rating";
import { PriceTag } from "@/components/ui/PriceTag";
import { ProductActions } from "@/components/product/ProductActions";
import { ProductGallery } from "@/components/product/ProductGallery";
import { products } from "@/mocks/products";
import { localeAlternates } from "@/lib/i18n/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const product = await getProduct(slug);
  if (!product) return {};
  return {
    title: locale === "ar" ? product.name_ar : product.name_en,
    description: locale === "ar" ? product.description_ar : product.description_en,
    alternates: localeAlternates(locale, `product/${slug}`),
  };
}

export default async function ProductPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const [product, dictionary] = await Promise.all([getProduct(slug), getDictionary(locale)]);
  if (!product) notFound();
  const name = locale === "ar" ? product.name_ar : product.name_en;
  const description = locale === "ar" ? product.description_ar : product.description_en;
  const galleryImages = [
    product.images[0],
    ...products.filter((item) => item.category !== product.category).map((item) => item.images[0]),
    ...products.filter((item) => item.category === product.category && item.id !== product.id).map((item) => item.images[0]),
  ].slice(0, 4);
  while (galleryImages.length < 4) galleryImages.push(product.images[0]);
  const isArabic = locale === "ar";
  const savings = product.compareAtPrice ? Math.round((1 - product.price / product.compareAtPrice) * 100) : null;

  return (
    <div className="product-page container-shell py-3 pb-28 md:py-8 md:pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context":"https://schema.org",
        "@type":"Product",
        name,
        description,
        image: product.images.map((image) => new URL(image, process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").toString()),
        offers: { "@type":"Offer", priceCurrency:"USD", price:product.price, availability:product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
        aggregateRating: { "@type":"AggregateRating", ratingValue:product.rating, reviewCount:product.reviewCount },
      }) }} />
      <div className="grid gap-5 md:grid-cols-2 md:gap-10">
        <ProductGallery name={name} images={galleryImages} />
        <section className="md:sticky md:top-24 md:self-start">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">{isArabic ? "مكياج · نباتي · للاستخدام اليومي" : `${product.category} · Vegan · ${product.sizes[0]}`}</p>
          {product.badges[0] ? <span className="mb-2 inline-block rounded-full bg-blush px-3 py-1 text-[10px] font-bold text-primary">{product.badges[0]}</span> : null}
          <h1 className="text-[26px] font-bold leading-tight md:text-3xl">{name}</h1>
          <div className="mt-2"><Rating value={product.rating} count={product.reviewCount} locale={locale} /></div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <PriceTag price={product.price} compareAtPrice={product.compareAtPrice} locale={locale} />
            {savings ? <span className="rounded-full bg-blush px-2 py-1 text-[10px] font-bold text-primary">{isArabic ? `خصم ${savings}%` : `Save ${savings}%`}</span> : null}
            <span className="ms-auto text-[10px] font-semibold text-success">● {dictionary.product.inStock}</span>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted md:text-sm md:leading-6">{description}</p>
          <div className="mt-4"><ProductActions product={product} locale={locale} dictionary={dictionary} /></div>

          <section className="mt-5 rounded-2xl border border-border bg-white p-4">
            <div className="flex items-center justify-between"><h2 className="text-sm font-bold">{dictionary.product.ingredients}</h2><button type="button" className="text-[10px] font-semibold text-primary">{isArabic ? "القائمة كاملة" : "Full list"} ›</button></div>
            <p className="mt-3 text-xs leading-5 text-muted">{isArabic ? "مزيج ناعم من الزيوت النباتية المغذية. خالٍ من العطور ومصمم ليمنح البشرة إحساساً مريحاً." : "A cushiony blend of nourishing plant oils that keeps the finish comfortable. Fragrance-free and formulated without drying alcohols."}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">{product.ingredients.map((ingredient) => <li key={ingredient} className="rounded-full bg-blush-light px-2.5 py-1.5 text-[10px]">{ingredient}</li>)}</ul>
            <p className="mt-3 text-[10px] text-muted">{isArabic ? "نباتي وخالٍ من القسوة، ومختبر من أطباء الجلد." : "Vegan, cruelty-free and dermatologist tested."}</p>
          </section>

          <section className="mt-5">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-base font-bold">{dictionary.product.reviews} <span className="rounded-full bg-blush px-2 py-0.5 text-[10px]">{product.reviewCount.toLocaleString(locale)}</span></h2><button type="button" className="text-[10px] font-semibold text-primary">{isArabic ? "عرض الكل" : "See all"} ›</button></div>
            <div className="grid grid-cols-[84px_1fr] items-center gap-3 rounded-2xl border border-border bg-white p-3">
              <div><p className="text-3xl font-bold leading-none">{product.rating.toFixed(1)}</p><p className="mt-1 text-[10px] tracking-wide text-primary">☆☆☆☆☆</p><p className="text-[9px] text-muted">{product.reviewCount.toLocaleString(locale)} {isArabic ? "تقييم" : "reviews"}</p></div>
              <div className="space-y-1 text-[9px]">{[5, 4, 3, 2, 1].map((stars, index) => <div key={stars} className="flex items-center gap-2"><span className="w-2">{stars}</span><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-blush"><div className="h-full rounded-full bg-primary" style={{ width: `${[78, 14, 5, 2, 1][index]}%` }} /></div><span className="w-6 text-end text-muted">{[78, 14, 5, 2, 1][index]}%</span></div>)}</div>
            </div>
            <div className="mt-3 space-y-2">
              {[
                [isArabic ? "أمارا أوكافور" : "Amara Okafor", isArabic ? "لون جميل وثابت طوال اليوم. العبوة رائعة." : "Berry Noir looks exactly like the swatch photo. It wears comfortably all day."],
                [isArabic ? "صوفيا ليندكفيست" : "Sofia Lindqvist", isArabic ? "ملمس ناعم وسهل الاستخدام، سأطلبه مجدداً." : "This one feels like a balm, and two thin layers give a beautiful buildable colour."],
              ].map(([reviewer, review]) => <article key={reviewer} className="rounded-2xl border border-border bg-white p-3">
                <div className="flex items-center gap-2"><span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-blush text-xs font-bold text-primary">{reviewer[0]}</span><div><h3 className="text-[10px] font-bold">{reviewer}</h3><p className="text-[9px] text-muted">◉ {isArabic ? "تم التحقق من الشراء" : "Verified buyer"}</p></div><span className="ms-auto text-[9px] text-muted">{isArabic ? "منذ ٣ أيام" : "3 days ago"}</span></div>
                <p className="mt-2 text-[10px] tracking-wide text-primary">☆☆☆☆☆</p><p className="mt-1 text-[11px] leading-5">{review}</p>
              </article>)}
            </div>
          </section>
        </section>
      </div>
    </div>
  );
}
