import Image from "next/image";
import Link from "next/link";
import hairSet from "../../../public/images/scalp-hair-set-fiberhance.webp";
import skinCare from "../../../public/images/LTWHITEOCT0339.webp";
import bodyCare from "../../../public/images/78.webp";
import { HeroCarousel, type HeroSlide } from "@/components/home/HeroCarousel";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { products } from "@/mocks/products";
import { ProductCard } from "@/components/product/ProductCard";
import { Icon } from "@/components/ui/Icon";
import { NewsletterForm } from "@/components/home/NewsletterForm";
import { ReviewCarousel } from "@/components/ui/ReviewCarousel";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const dictionary = await getDictionary(locale);
  const isArabic = locale === "ar";
  const slides: HeroSlide[] = [
    {
      title: dictionary.home.heroTitle,
      description: dictionary.home.heroText,
      action: dictionary.home.shopNow,
      href: `/${locale}/shop`,
      image: hairSet,
      alt: isArabic ? "مجموعة العناية بفروة الرأس والشعر" : "Scalp and hair care collection",
      tone: "bg-gradient-to-br from-cream via-blush-light to-blush",
    },
    {
      title: isArabic ? "عناية تناسب روتينك" : "Care for your daily routine",
      description: isArabic ? "تصفحي اختيارات العناية بالبشرة من أوبينغ." : "Explore Upping’s skincare picks for every day.",
      action: isArabic ? "تسوّقي العناية بالبشرة" : "Shop skincare",
      href: `/${locale}/shop?category=Skincare`,
      image: skinCare,
      alt: isArabic ? "عبوة عناية بالبشرة خضراء" : "Green skincare bottle",
      tone: "bg-gradient-to-br from-white via-cream to-[#e4eadc]",
    },
    {
      title: isArabic ? "مختارات المتسوقات" : "Customer favorites",
      description: isArabic ? "اكتشفي المنتجات المفضلة لدى متسوقات أوبينغ." : "Discover the products Upping shoppers keep coming back for.",
      action: isArabic ? "تسوّقي الأكثر مبيعاً" : "Shop best sellers",
      href: `/${locale}/best-sellers`,
      image: bodyCare,
      alt: isArabic ? "عبوة زبدة الجسم" : "Body butter jar",
      tone: "bg-gradient-to-br from-cream via-[#fbecd9] to-blush",
    },
  ];
  const categories = [
    { slug: "Skincare", name: locale === "ar" ? "العناية بالبشرة" : "Skincare" },
    { slug: "Face", name: locale === "ar" ? "المكياج" : "Makeup" },
    { slug: "Eyes", name: locale === "ar" ? "العيون" : "Eyes" },
    { slug: "Lips", name: locale === "ar" ? "الشفاه" : "Lips" },
  ].map((category) => {
    const categoryProducts = products.filter((product) => product.category === category.slug);
    return { ...category, count: categoryProducts.length, image: categoryProducts[0]?.images[0] || products[0].images[0] };
  });
  const offers = products.filter((product) => Boolean(product.compareAtPrice))
    .sort((a, b) => (1 - b.price / (b.compareAtPrice || b.price)) - (1 - a.price / (a.compareAtPrice || a.price)));
  const bestSellers = [...products].sort((a, b) => b.salesCount - a.salesCount);
  const newArrivals = [...products].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const reviews = locale === "ar"
    ? [
        { name: "نوران", review: "الطلب رائع والتغليف جميل جداً.", image: products[0].images[0], productName: products[0].name_ar },
        { name: "سارة", review: "ألوان جميلة وتوصيل سريع.", image: products[1].images[0], productName: products[1].name_ar },
        { name: "مريم", review: "الجودة أفضل مما توقعت.", image: products[3].images[0], productName: products[3].name_ar },
        { name: "مريم", review: "الجودة أفضل مما توقعت.", image: products[3].images[0], productName: products[3].name_ar },
      ]
    : [
        { name: "Nouran", review: "Beautiful products and thoughtful packaging.", image: products[0].images[0], productName: products[0].name_en },
        { name: "Sara", review: "Lovely shades and fast delivery.", image: products[1].images[0], productName: products[1].name_en },
        { name: "Mariam", review: "The quality was even better than I expected.", image: products[3].images[0], productName: products[3].name_en },
        { name: "Mariam", review: "The quality was even better than I expected.", image: products[3].images[0], productName: products[3].name_en },
      ];

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context":"https://schema.org",
        "@type":"Organization",
        name:"Upping",
        url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
        logo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/icon.png`,
      }) }} />
      <HeroCarousel slides={slides} locale={locale} />

      <section className="bg-blush-light py-10 md:py-14">
        <div className="container-shell">
          <div className="mb-4"><h2 className="text-2xl font-bold md:text-3xl">{dictionary.home.categories}</h2><p className="mt-1 text-sm text-muted">{dictionary.home.categoriesSubtitle}</p></div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {categories.map((category) => <Link key={category.slug} href={`/${locale}/shop?category=${category.slug}`} className="group relative aspect-[1.25/1] overflow-hidden rounded-2xl bg-blush">
              <Image src={category.image} alt="" fill sizes="(max-width:767px) 44vw, (max-width:1279px) 30vw, 23vw" data-image-settle className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-plum/90 via-plum/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 text-white">
                <span className="min-w-0"><span className="block truncate text-base font-bold">{category.name}</span><span className="mt-0.5 block text-sm">{category.count} {locale === "ar" ? "منتجات" : "products"}</span></span>
                <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-primary"><Icon name="chevron" className="h-4 w-4" /></span>
              </div>
            </Link>)}
          </div>
        </div>
      </section>

      <section className="bg-white py-10 md:py-14">
        <div className="product-section-shell">
          <div className="mb-4 flex items-end justify-between"><h2 className="text-2xl font-bold md:text-3xl">{dictionary.home.bestSellers}</h2><Link href={`/${locale}/best-sellers`} className="text-xs font-semibold text-primary">{dictionary.home.viewAll} ›</Link></div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-4 lg:grid-cols-3 xl:grid-cols-4">
            {bestSellers.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} locale={locale} dictionary={dictionary} />)}
          </div>
        </div>
      </section>

      <section className="bg-blush py-10 md:py-14">
        <div className="product-section-shell">
          <div className="mb-4 flex items-end justify-between"><h2 className="text-2xl font-bold md:text-3xl">{dictionary.home.offers}</h2><Link href={`/${locale}/offers`} className="text-xs font-semibold text-primary">{dictionary.home.viewAll} ›</Link></div>
          <div className="flex min-w-0 snap-x gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-3 lg:overflow-visible xl:grid-cols-4">
            {offers.map((product) => <ProductCard key={product.id} product={product} locale={locale} dictionary={dictionary} width="scroller" />)}
          </div>
        </div>
      </section>

      <section className="bg-blush-light py-10 md:py-14">
        <div className="product-section-shell">
          <div className="mb-4 flex items-end justify-between"><h2 className="text-2xl font-bold md:text-3xl">{dictionary.home.newArrivals}</h2><Link href={`/${locale}/shop?sort=newest`} className="text-xs font-semibold text-primary">{dictionary.home.viewAll} ›</Link></div>
          <div className="flex min-w-0 snap-x gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-3 lg:overflow-visible xl:grid-cols-4">
            {newArrivals.slice(0, 3).map((product) => <ProductCard key={product.id} product={product} locale={locale} dictionary={dictionary} width="scroller" />)}
          </div>
        </div>
      </section>

      <section className="bg-white py-10 md:py-14">
        <div className="container-shell">
          <h2 className="mb-3 text-2xl font-bold md:text-3xl">{dictionary.home.reviews}</h2>
          <div className="mb-4 flex items-center gap-2 text-xs text-muted"><span className="tracking-[0.12em] text-primary">☆☆☆☆☆</span><span>4.9 average · 1,284 reviews</span></div>
          <ReviewCarousel
            locale={locale}
            label={dictionary.home.reviews}
            items={reviews.map((item) => ({
              ...item,
              verifiedLabel: locale === "ar" ? "تم التحقق من الشراء" : "Verified buyer",
            }))}
          />
        </div>
      </section>
      <section className="bg-blush py-10 md:py-14">
        <div className="container-shell">
          <div className="mb-4 flex items-end justify-between"><h2 className="text-2xl font-bold md:text-3xl">{locale === "ar" ? "تسوّقي الإطلالة" : "Shop the look"}</h2><span className="text-[10px] text-primary">@upping.beauty</span></div>
          <div className="grid grid-cols-3 gap-2 md:grid-cols-6">{categories.concat(categories.slice(0,2)).map((category,index) => <Link key={`${category.slug}-${index}`} href={`/${locale}/shop?category=${category.slug}`} className="relative aspect-square overflow-hidden rounded-xl bg-blush-light"><Image src={category.image} alt={category.name} fill sizes="(max-width:768px) 33vw, 16vw" className="object-cover" /></Link>)}</div>
        </div>
      </section>
      <section className="bg-blush-light py-10 md:py-14">
        <div className="container-shell">
          <div className="rounded-2xl bg-primary p-5 text-white md:flex md:items-center md:justify-between md:gap-8 md:p-7">
            <div><h2 className="text-2xl font-bold md:text-3xl">{dictionary.home.subscribeTitle}</h2><p className="mt-1 max-w-xl text-sm leading-6 text-white/90">{dictionary.home.subscribeText}</p></div>
            <NewsletterForm locale={locale} dictionary={dictionary} />
          </div>
        </div>
      </section>
    </div>
  );
}
