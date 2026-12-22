import { mockMode, queryString, StoreError, type StoreSchema } from "./client";
import { customerCookie, serverStore } from "./server";
import { toProduct } from "./product-model";
import * as mock from "./mock-products";
import { SHIPPING_FEE, FREE_SHIPPING_THRESHOLD, WHATSAPP_NUMBER } from "@/lib/i18n/config";
import type { paths } from "./store.generated";
import { isProductSlug } from "./cache-tags";
import { isPublicBrand } from "./brands";

function hasStorePrice(product: StoreSchema<"StoreProduct">) {
  return typeof product.price === "number" && Number.isFinite(product.price);
}

export type CollectionKind = mock.CollectionKind;
export { getCollectionProducts, matchesProductSearch, normalizeSearchText, searchCatalog } from "./mock-products";

type ProductQuery = NonNullable<paths["/api/store/v1/products"]["get"]["parameters"]["query"]>;
type ProductParams = Omit<ProductQuery, "brand" | "q"> & { brands?: string[]; query?: string };

export async function getProducts(params: ProductParams = {}) {
  if (mockMode) {
    const result = params.collection ? {
      items: mock.getCollectionProducts(params.collection as CollectionKind),
    } : await mock.getProducts(params);
    const items = result.items.filter((item) =>
      (!params.skinType || item.skinTypes.includes(params.skinType)) &&
      (params.minPrice === undefined || item.price >= params.minPrice) &&
      (params.maxPrice === undefined || item.price <= params.maxPrice));
    const limit = params.limit ?? (items.length || 1);
    const page = params.page ?? 1;
    return { items: items.slice((page - 1) * limit, page * limit), total: items.length, page, pages: Math.ceil(items.length / limit) };
  }
  const { query, brands, sort, ...filters } = params;
  const sorts: Record<string, string> = { "price-low": "price_asc", "price-high": "price_desc", rating: "top_rated" };
  const result = await serverStore<StoreSchema<"PagedOfStoreProduct">>(
    "/products" + queryString({ ...filters, q: query, brand: brands?.join(","), sort: sort && (sorts[sort] ?? sort) }),
    ["catalog"],
  );
  return { ...result, items: result.items.filter(hasStorePrice).map(toProduct) };
}

export async function getProduct(slug: string) {
  if (mockMode) return mock.getProduct(slug);
  if (!isProductSlug(slug)) return null;
  try {
    const product = await serverStore<StoreSchema<"StoreProduct">>(
      `/products/${encodeURIComponent(slug)}`, ["product:" + slug, "catalog:details"]);
    return hasStorePrice(product) ? toProduct(product) : null;
  } catch (error) {
    if (error instanceof StoreError && error.status === 404) return null;
    throw error;
  }
}

export async function getRelated(slug: string) {
  const related = await serverStore<StoreSchema<"StoreProduct">[]>(`/products/${encodeURIComponent(slug)}/related`,
    ["product:" + slug, "catalog:details"]);
  // Resolve cards through their own product cache so a price change updates every place it is displayed.
  const products = await Promise.all(related.filter(hasStorePrice).slice(0, 4).map((item) => getProduct(item.slug)));
  return products.flatMap((product) => product ? [product] : []);
}

export const getReviews = (slug: string) =>
  serverStore<StoreSchema<"ReviewPage">>(`/products/${encodeURIComponent(slug)}/reviews`, ["reviews:" + slug]);
export const getCategories = () => serverStore<StoreSchema<"StoreTaxonomy">[]>("/categories", ["catalog"]);
export const getBrands = async () => (await serverStore<StoreSchema<"StoreTaxonomy">[]>("/brands", ["catalog"])).filter(isPublicBrand);
export const getFilters = async () => {
  const filters = await serverStore<StoreSchema<"FilterResponse">>("/filters", ["catalog"]);
  return { ...filters, brands: filters.brands.filter(isPublicBrand) };
};
export const getBanners = () => serverStore<StoreSchema<"StoreBanner">[]>("/banners", ["banners"]);
export const getAnnouncements = () => serverStore<StoreSchema<"StoreAnnouncement">[]>("/announcements", ["announcements"]);
export async function getServerSession() {
  if (!await customerCookie()) return null;
  try { return await serverStore<StoreSchema<"CustomerView">>("/auth/me"); }
  catch (error) {
    if (error instanceof StoreError && error.status === 401) return null;
    throw error;
  }
}

export const getConfig = (): Promise<StoreSchema<"ConfigRow">> => mockMode
  ? Promise.resolve({
    currency: "EGP", shippingFee: SHIPPING_FEE, freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    maxQuantity: 3, deliveryMinDays: 3, deliveryMaxDays: 5, vatRate: 0, whatsAppNumber: WHATSAPP_NUMBER,
  })
  : serverStore("/config", ["config"]);
