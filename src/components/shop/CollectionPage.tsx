import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { getCollectionProducts, getProducts, type CollectionKind } from "@/lib/api/products";
import { products } from "@/mocks/products";
import { mockMode } from "@/lib/api/client";
import type { Product } from "@/types/product";
import { ProductCard } from "@/components/product/ProductCard";
import { CollectionSort } from "@/components/shop/CollectionSort";

const pageSize = 6;

function getSortedProducts(items: Product[], sort: string) {
  return items.sort((a, b) => {
    if (sort === "discount") {
      const discountA = a.discountPercent ?? (a.compareAtPrice ? (1 - a.price / a.compareAtPrice) * 100 : 0);
      const discountB = b.discountPercent ?? (b.compareAtPrice ? (1 - b.price / b.compareAtPrice) * 100 : 0);
      return discountB - discountA;
    }
    if (sort === "sales") return b.salesCount - a.salesCount;
    if (sort === "newest") return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    if (sort === "price-low") return a.price - b.price;
    if (sort === "price-high") return b.price - a.price;
    if (sort === "rating") return b.rating - a.rating;
    return 0;
  });
}

export function getCollectionCopy(collection: CollectionKind, dictionary: Dictionary) {
  return collection === "offers"
    ? { title: dictionary.collection.offersTitle, description: dictionary.collection.offersDescription, subtitle: dictionary.collection.offersSubtitle }
    : { title: dictionary.collection.bestSellersTitle, description: dictionary.collection.bestSellersDescription, subtitle: dictionary.collection.bestSellersSubtitle };
}

export async function CollectionPage({
  locale,
  collection,
  page,
  sort,
  dictionary,
}: {
  locale: Locale;
  collection: CollectionKind;
  page: number;
  sort?: string;
  dictionary: Dictionary;
}) {
  const defaultSort = collection === "offers" ? "discount" : "sales";
  const activeSort = sort || defaultSort;
  const { title, subtitle } = getCollectionCopy(collection, dictionary);
  let items: Product[];
  if (mockMode) items = getCollectionProducts(collection, products);
  else {
    const first = await getProducts({ collection, page: 1, limit: 48 });
    const remaining = await Promise.all(Array.from({ length: Math.max(0, first.pages - 1) }, (_, index) =>
      getProducts({ collection, page: index + 2, limit: 48 })));
    items = [first, ...remaining].flatMap((result) => result.items);
  }
  const sorted = activeSort === defaultSort ? items : getSortedProducts(items, activeSort);
  const visible = sorted.slice(0, page * pageSize);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const itemList = sorted.map((product, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: new URL(`/${locale}/product/${product.slug}`, siteUrl).toString(),
    name: locale === "ar" ? product.name_ar : product.name_en,
  }));
  const nextPage = page + 1;
  const nextSearch = new URLSearchParams();
  if (activeSort !== defaultSort) nextSearch.set("sort", activeSort);
  nextSearch.set("page", String(nextPage));

  return (
    <div className="product-section-shell py-5">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListOrder: "https://schema.org/ItemListOrderDescending",
        numberOfItems: sorted.length,
        itemListElement: itemList,
      }).replace(/</g, "\\u003c") }} />
      <nav aria-label={locale === "ar" ? "مسار التنقل" : "Breadcrumb"} className="mb-4 text-xs text-muted">
        <ol className="flex items-center gap-2">
          <li><Link href={`/${locale}`} className="hover:text-green-900">{dictionary.collection.home}</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-green-900">{title}</li>
        </ol>
      </nav>
      <header className="mb-5">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </header>
      <section aria-label={title}>
        <h2 className="sr-only">{title}</h2>
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-xs text-muted" role="status">{sorted.length} {dictionary.collection.productCount}</p>
          <CollectionSort locale={locale} collection={collection} sort={activeSort} dictionary={dictionary} />
        </div>
        {visible.length ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((product, index) => <ProductCard key={product.id} product={product} locale={locale} dictionary={dictionary} priority={index < 2} />)}
          </div>
        ) : (
          <p className="rounded-2xl border border-sand-200 bg-white px-4 py-12 text-center text-sm text-muted">{dictionary.collection.empty}</p>
        )}
        {visible.length < sorted.length ? (
          <div className="mt-6 text-center [overflow-anchor:none]">
            <Link href={`/${locale}/${collection}?${nextSearch}`} scroll={false} className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border-input bg-white px-5 text-sm font-semibold text-green-900 hover:border-green-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-900 md:w-auto">
              {dictionary.shop.loadMore}
            </Link>
          </div>
        ) : null}
      </section>
    </div>
  );
}
