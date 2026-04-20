import {
  createRootRouteWithContext,
  createRoute,
  createRouter
} from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";

import { AppShell } from "./components/app-shell";
import { CheckoutPage } from "./routes/checkout";
import { FeaturedPage } from "./routes/featured";
import { HomePage } from "./routes/home";
import { ProductDetailPage } from "./routes/product-detail";
import { SearchPage } from "./routes/search";
import { productQuery, productsQuery, searchProductsQuery } from "./lib/queries";

type RouterContext = {
  queryClient: QueryClient;
};

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: AppShell
});

const parsePage = (value: unknown): number => {
  if (typeof value !== "number" && typeof value !== "string") {
    return 1;
  }

  const parsed = Number.parseInt(String(value), 10);
  return Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
};

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  validateSearch: (search: Record<string, unknown>) => ({
    category: typeof search.category === "string" && search.category ? search.category : "All",
    page: parsePage(search.page)
  }),
  loaderDeps: ({ search }) => ({
    category: search.category,
    page: search.page
  }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(
      deps.category === "All"
        ? productsQuery({ page: deps.page })
        : productsQuery({
            category: deps.category,
            page: deps.page
          })
    ),
  component: HomePage
});

const productRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/products/$productId",
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(productQuery(params.productId)),
  component: ProductDetailPage
});

const checkoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/checkout",
  component: CheckoutPage
});

const featuredRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/featured",
  validateSearch: (search: Record<string, unknown>) => ({
    page: parsePage(search.page)
  }),
  loaderDeps: ({ search }) => ({
    page: search.page
  }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(
      productsQuery({
        featured: true,
        page: deps.page
      })
    ),
  component: FeaturedPage
});

const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/search",
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : "",
    page: parsePage(search.page)
  }),
  loaderDeps: ({ search }) => ({
    q: search.q.trim(),
    page: search.page
  }),
  loader: ({ context, deps }) => {
    if (!deps.q) {
      return null;
    }

    return context.queryClient.ensureQueryData(searchProductsQuery(deps.q, deps.page));
  },
  component: SearchPage
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  featuredRoute,
  productRoute,
  searchRoute,
  checkoutRoute
]);

export const createAppRouter = (queryClient: QueryClient) =>
  createRouter({
    routeTree,
    context: {
      queryClient
    },
    defaultPendingComponent: () => <div className="loading-state">Loading…</div>,
    defaultNotFoundComponent: () => (
      <div className="checkout-card">
        <p className="eyebrow">Not found</p>
        <h2>This page does not exist.</h2>
      </div>
    )
  });

export type AppRouter = ReturnType<typeof createAppRouter>;

declare module "@tanstack/react-router" {
  interface Register {
    router: AppRouter;
  }
}
