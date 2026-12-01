import Image from "next/image";
import Link from "next/link";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { products } from "@/mocks/products";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/Button";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ar";
  const dictionary = await getDictionary(locale);
  const categories = [
    { name: locale === "ar" ? "العناية بالبشرة" : "Skincare", slug: "Skincare", image: products[3].images[0] },
    { name: locale === "ar" ? "المكياج" : "Makeup", slug: "Face", image: products[1].images[0] },
    { name: locale === "ar" ? "الشعر" : "Hair", slug: "Eyes", image: products[4].images[0] },
    { name: locale === "ar" ? "العطور" : "Fragrance", slug: "Lips", image: products[0].images[0] },
  ];
  const reviews = locale === "ar"
    ? [["نوران", "الطلب رائع والتغليف جميل جداً."], ["سارة", "ألوان جميلة وتوصيل سريع."], ["مريم", "الجودة أفضل مما توقعت."]]
    : [["Nouran", "Beautiful products and thoughtful packaging."], ["Sara", "Lovely shades and fast delivery."], ["Mariam", "The quality was even better than I expected."]];

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context":"https://schema.org",
        "@type":"Organization",
        name:"Upping",
        url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
        logo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/icon.png`,
      }) }} />
      <section className="container-shell py-2">
        <div className="relative isolate min-h-[410px] overflow-hidden rounded-2xl bg-blush md:min-h-[360px] lg:grid lg:min-h-[500px] lg:grid-cols-2 lg:items-center">
          <Image src={products[1].images[0]} alt={locale === "ar" ? "مجموعة مكياج وأدوات جمال" : "Makeup and beauty collection"} fill preload fetchPriority="high" quality={75} sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) calc(100vw - 48px), (max-width: 1279px) calc((100vw - 64px) / 2), 608px" className="absolute inset-0 z-0 object-cover lg:relative lg:col-start-2 lg:h-full" />
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-plum/80 via-plum/15 to-transparent lg:hidden" />
          <div className="absolute inset-x-0 bottom-0 z-20 px-5 pb-5 text-white lg:relative lg:col-start-1 lg:row-start-1 lg:inset-auto lg:px-12 lg:py-12 lg:text-plum">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white lg:text-primary">{dictionary.home.eyebrow}</p>
            <h1 className="max-w-md text-[28px] font-bold leading-[1.08] lg:text-5xl">{dictionary.home.heroTitle}</h1>
            <p className="mt-2 max-w-md text-xs leading-5 text-white/90 lg:mt-4 lg:text-sm lg:leading-7 lg:text-muted">{dictionary.home.heroText}</p>
            <div className="mt-3 flex gap-2 lg:mt-6">
              <Link href={`/${locale}/shop`} className="inline-flex min-h-9 items-center justify-center rounded-full bg-white px-4 text-xs font-bold text-primary lg:min-h-11 lg:px-5 lg:text-sm lg:bg-primary lg:text-white">{dictionary.home.shopNow}</Link>
              <Link href={`/${locale}/shop`} className="inline-flex min-h-9 items-center justify-center rounded-full border border-white px-4 text-xs font-bold text-white lg:min-h-11 lg:px-5 lg:text-sm lg:border-primary lg:text-primary">{locale === "ar" ? "اكتشفي درجتك" : "Find my shade"}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-shell py-2">
        <h2 className="mb-3 text-base font-bold">{dictionary.home.categories}</h2>
        <ul className="flex min-w-0 snap-x gap-2 overflow-x-auto pb-1">
          {categories.map((category, index) => <li key={category.slug} className="shrink-0"><Link href={`/${locale}/shop?category=${category.slug}`} className={`inline-flex min-h-9 items-center rounded-full border px-3 text-xs font-semibold ${index === 0 ? "border-primary bg-primary text-white" : "border-border bg-white text-plum"}`}>{category.name}</Link></li>)}
        </ul>
      </section>

      <section className="container-shell py-2">
        <div className="mb-3 flex items-end justify-between"><h2 className="text-base font-bold">{dictionary.home.bestSellers}</h2><Link href={`/${locale}/shop?sort=rating`} className="text-xs font-semibold text-primary">{dictionary.home.viewAll} ›</Link></div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-3 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} locale={locale} compact />)}
        </div>
      </section>

      <section className="container-shell py-5">
        <div className="mb-3 flex items-end justify-between"><h2 className="text-base font-bold">{dictionary.home.newArrivals}</h2><Link href={`/${locale}/shop?sort=new`} className="text-xs font-semibold text-primary">{dictionary.home.viewAll} ›</Link></div>
        <div className="flex min-w-0 snap-x gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible">
          {products.slice(4, 7).map((product) => <div key={product.id} className="w-[33vw] max-w-[150px] shrink-0 snap-start lg:w-auto lg:max-w-none"><ProductCard product={product} locale={locale} compact /></div>)}
        </div>
      </section>

      <section className="container-shell py-7">
        <h2 className="mb-2 text-lg font-bold">{dictionary.home.reviews}</h2>
        <div className="mb-3 flex items-center gap-2 text-xs text-muted"><span className="tracking-[0.12em] text-primary">☆☆☆☆☆</span><span>4.9 average · 1,284 reviews</span></div>
        <div className="grid gap-3 md:grid-cols-3">
          {reviews.map(([name, review]) => (
            <blockquote key={name} className="rounded-2xl border border-border bg-white p-4"><div className="mb-2 text-xs tracking-[0.12em] text-primary">☆☆☆☆☆</div><p className="text-xs leading-5">{review}</p><footer className="mt-3 flex items-center gap-2 text-[10px] font-bold"><span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-full bg-blush text-primary">{name[0]}</span>{name}<span className="font-normal text-muted">Verified buyer</span></footer></blockquote>
          ))}
        </div>
      </section>
      <section className="container-shell py-10">
        <div className="mb-3 flex items-end justify-between"><h2 className="text-base font-bold">{locale === "ar" ? "تسوّقي الإطلالة" : "Shop the look"}</h2><span className="text-[10px] text-primary">@upping.beauty</span></div>
        <div className="grid grid-cols-3 gap-2 md:grid-cols-6">{categories.concat(categories.slice(0,2)).map((category,index) => <Link key={`${category.slug}-${index}`} href={`/${locale}/shop?category=${category.slug}`} className="relative aspect-square overflow-hidden rounded-xl bg-blush"><Image src={category.image} alt={category.name} fill sizes="(max-width:768px) 33vw, 16vw" className="object-cover" /></Link>)}</div>
      </section>
      <section className="container-shell py-2">
        <form className="rounded-2xl bg-primary p-4 text-white md:flex md:items-center md:justify-between md:gap-8 md:p-6" action={`/${locale}/sign-up`}>
          <div><h2 className="text-base font-bold">{locale === "ar" ? "انضمي إلى قائمة أوبينغ" : "Join the Upping List"}</h2><p className="mt-1 text-xs leading-5 text-white/80">{locale === "ar" ? "احصلي على 10% خصم على طلبك الأول." : "Get 10% off your first order, plus early access to new shades and limited drops."}</p></div>
          <div className="mt-3 grid gap-2 md:mt-0 md:min-w-72"><label className="sr-only" htmlFor="newsletter-email">{dictionary.auth.email}</label><input id="newsletter-email" name="email" type="email" required placeholder={dictionary.auth.email} className="min-h-10 min-w-0 rounded-full border border-white/40 bg-white/10 px-4 text-xs text-white placeholder:text-white/70" /><Button className="min-h-10 bg-white text-xs text-primary hover:bg-blush">{locale === "ar" ? "انضمي" : "Subscribe"} →</Button><p className="text-[9px] text-white/70">No spam, just beauty. Unsubscribe anytime.</p></div>
        </form>
      </section>
    </div>
  );
}
