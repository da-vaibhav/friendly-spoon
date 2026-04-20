import { useMemo } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";

import { PaginationControls } from "../components/pagination-controls";
import { ProductCard } from "../components/product-card";
import { productsQuery } from "../lib/queries";

export const HomePage = () => {
  const search = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });
  const selectedCategory = search.category;
  const currentPage = search.page;
  const catalogQuery =
    selectedCategory === "All"
      ? productsQuery({ page: currentPage })
      : productsQuery({ category: selectedCategory, page: currentPage });

  const { data } = useSuspenseQuery(catalogQuery);

  const categories = useMemo(
    () => ["All", ...data.categories],
    [data.categories]
  );

  return (
    <div className="page-stack">
      <section className="hero">
        <div>
          <p className="eyebrow">Curated essentials</p>
          <h2>Modern home pieces with a warm, calm feel.</h2>
          <p className="muted">
            A tiny storefront built with React, TanStack Router and Query, Hono,
            TypeScript, Postgres, and Docker.
          </p>
        </div>
      </section>

      <section className="page-stack">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Browse</p>
            <h2>Shop by category</h2>
          </div>
          <Link className="button button--secondary" to="/featured" search={{ page: 1 }}>
            View featured
          </Link>
          <div className="chip-row">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={
                  category === selectedCategory ? "chip chip--active" : "chip"
                }
                onClick={() => {
                  void navigate({
                    to: "/",
                    search: {
                      category,
                      page: 1
                    }
                  });
                }}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="product-grid">
          {data.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        <PaginationControls
          page={data.pagination.page}
          totalPages={data.pagination.totalPages}
          onPageChange={(page) => {
            void navigate({
              to: "/",
              search: {
                category: selectedCategory,
                page
              }
            });
          }}
        />
      </section>
    </div>
  );
};
