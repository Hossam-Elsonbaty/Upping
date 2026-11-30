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
    { name: locale === "ar" ? "شفاه" : "Lips", slug: "Lips", image: products[0].images[0] },
    { name: locale === "ar" ? "وجه" : "Face", slug: "Face", image: products[1].images[0] },
    { name: locale === "ar" ? "عيون" : "Eyes", slug: "Eyes", image: products[4].images[0] },
    { name: locale === "ar" ? "العناية بالبشرة" : "Skincare", slug: "Skincare", image: products[3].images[0] },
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
      <section className="container-shell py-6">
        <div className="grid min-h-[420px] overflow-hidden rounded-[32px] bg-blush lg:grid-cols-2">
          <div className="order-2 flex flex-col justify-center px-7 py-10 lg:order-1 lg:px-16">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-primary">{dictionary.home.eyebrow}</p>
            <h1 className="max-w-md text-4xl font-bold leading-tight text-plum lg:text-6xl">{dictionary.home.heroTitle}</h1>
            <p className="mt-5 max-w-md text-sm leading-7 text-muted lg:text-base">{dictionary.home.heroText}</p>
            <Link href={`/${locale}/shop`} className="mt-7"><Button>{dictionary.home.shopNow}</Button></Link>
          </div>
          <div className="relative order-1 aspect-[5/4] lg:order-2 lg:aspect-auto">
            <Image src={products[1].images[0]} alt={locale === "ar" ? "مجموعة مكياج وأدوات جمال" : "Makeup and beauty collection"} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </div>
        </div>
      </section>

      <section className="container-shell py-10">
        <h2 className="mb-6 text-2xl font-bold">{dictionary.home.categories}</h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {categories.map((category) => (
            <li key={category.slug}>
              <Link href={`/${locale}/shop?category=${category.slug}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-blush">
                  <Image src={category.image} alt={category.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover transition group-hover:scale-105" />
                </div>
                <span className="mt-3 block text-sm font-bold">{category.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-shell py-10">
        <div className="mb-6 flex items-end justify-between"><h2 className="text-2xl font-bold">{dictionary.home.newArrivals}</h2><Link href={`/${locale}/shop?sort=new`} className="text-sm font-semibold text-primary">{dictionary.home.viewAll}</Link></div>
        <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
          {products.slice(0, 4).map((product) => <div key={product.id} className="w-[46vw] shrink-0 snap-start md:w-[31vw] lg:w-auto"><ProductCard product={product} locale={locale} /></div>)}
        </div>
      </section>

      <section className="container-shell py-10">
        <h2 className="mb-6 text-2xl font-bold">{dictionary.home.bestSellers}</h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {products.slice(4).map((product) => <ProductCard key={product.id} product={product} locale={locale} />)}
        </div>
      </section>

      <section className="bg-blush-light py-12">
        <div className="container-shell">
          <h2 className="mb-6 text-2xl font-bold">{dictionary.home.offers}</h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {products.filter((product) => product.compareAtPrice).map((product) => <ProductCard key={product.id} product={product} locale={locale} />)}
          </div>
        </div>
      </section>

      <section className="container-shell py-12">
        <h2 className="mb-6 text-2xl font-bold">{dictionary.home.reviews}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[["نوران", "الطلب رائع والتغليف جميل جداً."], ["Sara", "Beautiful shades and fast delivery."], ["مريم", "الجودة أفضل مما توقعت."]].map(([name, review]) => (
            <blockquote key={name} className="rounded-3xl border border-border bg-white p-6"><div className="mb-3 text-primary">★★★★★</div><p className="text-sm leading-7">{review}</p><footer className="mt-4 text-xs font-bold">{name}</footer></blockquote>
          ))}
        </div>
      </section>
    </div>
  );
}
