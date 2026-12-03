import type { Dictionary } from "@/lib/i18n/getDictionary";
import type { Locale } from "@/lib/i18n/config";
import type { Product } from "@/types/product";
import { ProductCard } from "@/components/product/ProductCard";

export function RelatedProducts({
  products,
  locale,
  dictionary,
}: {
  products: Product[];
  locale: Locale;
  dictionary: Dictionary;
}) {
  if (products.length === 0) return null;

  return (
    <section className="product-section-shell mt-10 md:mt-14" aria-labelledby="related-products-heading">
      <h2 id="related-products-heading" className="mb-4 text-lg font-bold md:mb-5 md:text-xl">
        {dictionary.product.recommendations}
      </h2>
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} locale={locale} dictionary={dictionary} />
        ))}
      </div>
    </section>
  );
}
