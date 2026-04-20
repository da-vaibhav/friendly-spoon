import { queryOptions } from "@tanstack/react-query";

import { apiFetch } from "./api";
import type { Product, ProductListResponse, SearchResponse } from "../types";

export const productsQuery = (options?: { category?: string; featured?: boolean; page?: number }) =>
  queryOptions({
    queryKey: ["products", options?.category ?? "", options?.featured ?? null, options?.page ?? 1],
    queryFn: () => {
      const params = new URLSearchParams();
      if (options?.category) {
        params.set("category", options.category);
      }
      if (typeof options?.featured === "boolean") {
        params.set("featured", String(options.featured));
      }
      params.set("page", String(options?.page ?? 1));

      return apiFetch<ProductListResponse>(`/api/products?${params.toString()}`);
    }
  });

export const productQuery = (productId: string) =>
  queryOptions({
    queryKey: ["products", productId],
    queryFn: () => apiFetch<Product>(`/api/products/${productId}`)
  });

export const searchProductsQuery = (searchTerm: string, page = 1) =>
  queryOptions({
    queryKey: ["search", searchTerm, page],
    queryFn: () =>
      apiFetch<SearchResponse>(
        `/api/search?q=${encodeURIComponent(searchTerm)}&page=${page}`
      )
  });
