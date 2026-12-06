export function formatPrice(value) {
  const number = Number(value) || 0;
  return number.toLocaleString("en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: number % 1 === 0 ? 0 : 2,
  });
}

export function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function discountPercent(price, priceAfterDiscount) {
  if (!priceAfterDiscount || priceAfterDiscount >= price) return 0;
  return Math.round(((price - priceAfterDiscount) / price) * 100);
}

export function productPrice(product) {
  if (!product) return 0;
  return product.priceAfterDiscount && product.priceAfterDiscount < product.price
    ? product.priceAfterDiscount
    : product.price;
}

export function imageUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith("Route-Academy")) return `https://ecommerce.routemisr.com/${path}`;
  return `https://ecommerce.routemisr.com/Route-Academy-products/${path}`;
}
