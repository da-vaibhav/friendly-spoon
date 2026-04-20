export const formatPrice = (priceCents: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(priceCents / 100);

