import client from "./client";

/**
 * The API caps "limit" at 50, so the full catalogue is collected page by page.
 * Used by the text search, because the API's own keyword filter returns no
 * results on this deployment.
 */
export async function fetchAllProducts() {
  const first = await client.get("/products", { params: { limit: 50, page: 1 } });
  const totalPages = first.data?.metadata?.numberOfPages || 1;
  let items = first.data?.data || [];

  for (let page = 2; page <= totalPages; page += 1) {
    const next = await client.get("/products", { params: { limit: 50, page } });
    items = items.concat(next.data?.data || []);
  }

  return items;
}

export function matchesKeyword(product, keyword) {
  const term = keyword.trim().toLowerCase();
  if (!term) return true;

  const haystack = [
    product.title,
    product.description,
    product.brand?.name,
    product.category?.name,
    ...(Array.isArray(product.subcategory)
      ? product.subcategory.map((item) => item.name)
      : []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return term.split(/\s+/).every((word) => haystack.includes(word));
}
