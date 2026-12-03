import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CURRENCY, isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getProduct } from "@/lib/api/products";
import { Rating } from "@/components/ui/Rating";
import { ProductActions } from "@/components/product/ProductActions";
import { ProductGallery } from "@/components/product/ProductGallery";
import { products } from "@/mocks/products";
import { localeAlternates } from "@/lib/i18n/metadata";
import { ReviewCarousel } from "@/components/ui/ReviewCarousel";
import { RelatedProducts } from "@/components/product/RelatedProducts";
import { getDefaultSize } from "@/types/product";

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
  const defaultSize = getDefaultSize(product);
  const galleryImages = [
    product.images[0],
    ...products.filter((item) => item.category !== product.category).map((item) => item.images[0]),
    ...products.filter((item) => item.category === product.category && item.id !== product.id).map((item) => item.images[0]),
  ].slice(0, 4);
  while (galleryImages.length < 4) galleryImages.push(product.images[0]);
  const isArabic = locale === "ar";
  const relatedProducts = products
    .filter((item) => item.slug !== product.slug)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category) || b.salesCount - a.salesCount)
    .slice(0, 4);

  return (
    <div className="py-2 pb-28 md:py-8 md:pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context":"https://schema.org",
        "@type":"Product",
        name,
        description,
        image: product.images.map((image) => new URL(image, process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").toString()),
        offers: { "@type":"Offer", priceCurrency:CURRENCY, price:defaultSize?.price ?? product.price, availability:(defaultSize?.inStock ?? product.inStock) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
        aggregateRating: { "@type":"AggregateRating", ratingValue:product.rating, reviewCount:product.reviewCount },
      }) }} />
      <div className="product-page container-shell">
      <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 md:gap-10">
        <ProductGallery name={name} images={galleryImages} />
        <section className="min-w-0 md:sticky md:top-24 md:self-start">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">{isArabic ? "مكياج · نباتي · للاستخدام اليومي" : `${product.category} · Vegan${defaultSize ? ` · ${defaultSize.label_en}` : ""}`}</p>
          {product.badges[0] ? <span className="mb-2 inline-block rounded-full bg-blush px-3 py-1 text-xs font-bold text-primary">{product.badges[0]}</span> : null}
          <h1 className="text-[26px] font-bold leading-tight md:text-3xl">{name}</h1>
          <div className="mt-2"><Rating value={product.rating} count={product.reviewCount} locale={locale} /></div>
          <p className="mt-3 text-xs leading-5 text-muted md:text-sm md:leading-6">{description}</p>
          <div className="mt-4"><ProductActions product={product} locale={locale} dictionary={dictionary} /></div>

          <section className="mt-5 rounded-2xl border border-border bg-white p-4">
            <div className="flex items-center justify-between"><h2 className="text-sm font-bold">{dictionary.product.ingredients}</h2><button type="button" className="text-xs font-semibold text-primary">{isArabic ? "القائمة كاملة" : "Full list"} ›</button></div>
            <p className="mt-3 text-xs leading-5 text-muted">{isArabic ? "مزيج ناعم من الزيوت النباتية المغذية. خالٍ من العطور ومصمم ليمنح البشرة إحساساً مريحاً." : "A cushiony blend of nourishing plant oils that keeps the finish comfortable. Fragrance-free and formulated without drying alcohols."}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">{product.ingredients.map((ingredient) => <li key={ingredient} className="rounded-full bg-blush-light px-2.5 py-1.5 text-xs">{ingredient}</li>)}</ul>
            <p className="mt-3 text-xs text-muted">{isArabic ? "نباتي وخالٍ من القسوة، ومختبر من أطباء الجلد." : "Vegan, cruelty-free and dermatologist tested."}</p>
          </section>

        </section>
      </div>
      <section className="mt-8 min-w-0 md:mt-10">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-base font-bold">{dictionary.product.reviews} <span className="rounded-full bg-blush px-2 py-0.5 text-xs">{product.reviewCount.toLocaleString(locale)}</span></h2><button type="button" className="text-xs font-semibold text-primary">{isArabic ? "عرض الكل" : "See all"} ›</button></div>
        <div className="grid grid-cols-[84px_1fr] items-center gap-3 rounded-2xl border border-border bg-white p-3 md:max-w-2xl">
          <div><p className="text-3xl font-bold leading-none">{product.rating.toFixed(1)}</p><p className="mt-1 text-xs tracking-wide text-primary">☆☆☆☆☆</p><p className="text-xs text-muted">{product.reviewCount.toLocaleString(locale)} {isArabic ? "تقييم" : "reviews"}</p></div>
          <div className="space-y-1 text-xs">{[5, 4, 3, 2, 1].map((stars, index) => <div key={stars} className="flex items-center gap-2"><span className="w-2">{stars}</span><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-blush"><div className="h-full rounded-full bg-primary" style={{ width: `${[78, 14, 5, 2, 1][index]}%` }} /></div><span className="w-6 text-end text-muted">{[78, 14, 5, 2, 1][index]}%</span></div>)}</div>
        </div>
        <div className="mt-3">
          <ReviewCarousel
            locale={locale}
            label={dictionary.product.reviews}
            cardsPerView={4}
            items={[
              {
                name: isArabic ? "أمارا أوكافور" : "Amara Okafor",
                review: isArabic ? "لون جميل وثابت طوال اليوم. العبوة رائعة." : "This shade looks exactly like the swatch photo. It wears comfortably all day.",
                image: product.images[0],
                productName: name,
                verifiedLabel: isArabic ? "تم التحقق من الشراء" : "Verified buyer",
                timeLabel: isArabic ? "منذ ٣ أيام" : "3 days ago",
              },
              {
                name: isArabic ? "صوفيا ليندكفيست" : "Sofia Lindqvist",
                review: isArabic ? "ملمس ناعم وسهل الاستخدام، سأطلبه مجدداً." : "This one feels like a balm, and two thin layers give a beautiful buildable colour.",
                image: product.images[0],
                productName: name,
                verifiedLabel: isArabic ? "تم التحقق من الشراء" : "Verified buyer",
                timeLabel: isArabic ? "منذ أسبوع" : "1 week ago",
              },
              {
                name: isArabic ? "صوفيا ليندكفيست" : "Sofia Lindqvist",
                review: isArabic ? "ملمس ناعم وسهل الاستخدام، سأطلبه مجدداً." : "This one feels like a balm, and two thin layers give a beautiful buildable colour.",
                image: product.images[0],
                productName: name,
                verifiedLabel: isArabic ? "تم التحقق من الشراء" : "Verified buyer",
                timeLabel: isArabic ? "منذ أسبوع" : "1 week ago",
              },
              {
                name: isArabic ? "صوفيا ليندكفيست" : "Sofia Lindqvist",
                review: isArabic ? "ملمس ناعم وسهل الاستخدام، سأطلبه مجدداً." : "This one feels like a balm, and two thin layers give a beautiful buildable colour.",
                image: product.images[0],
                productName: name,
                verifiedLabel: isArabic ? "تم التحقق من الشراء" : "Verified buyer",
                timeLabel: isArabic ? "منذ أسبوع" : "1 week ago",
              },
            ]}
          />
        </div>
      </section>
      </div>
      <RelatedProducts products={relatedProducts} locale={locale} dictionary={dictionary} />
    </div>
  );
}
