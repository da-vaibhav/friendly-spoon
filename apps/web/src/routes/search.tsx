import { FormEvent, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";

import { PaginationControls } from "../components/pagination-controls";
import { ProductCard } from "../components/product-card";
import { searchProductsQuery } from "../lib/queries";

export const SearchPage = () => {
  const search = useSearch({ from: "/search" });
  const navigate = useNavigate({ from: "/search" });
  const [inputValue, setInputValue] = useState(search.q);
  const normalizedQuery = search.q.trim();

  useEffect(() => {
    setInputValue(search.q);
  }, [search.q]);

  const { data, isFetching } = useQuery({
    ...searchProductsQuery(normalizedQuery, search.page),
    enabled: normalizedQuery.length > 0
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

      void navigate({
        to: "/search",
        search: {
          q: inputValue.trim(),
          page: 1
        }
      });
  };

  return (
    <div className="page-stack">
      <section className="search-hero">
        <div>
          <p className="eyebrow">Search</p>
          <h2>Find products by name, category, or details.</h2>
          <p className="muted">
            Search the catalog with a simple keyword and browse matching results.
          </p>
        </div>

        <form className="search-form" onSubmit={handleSubmit}>
          <input
            aria-label="Search products"
            name="q"
            placeholder="Try lamp, decor, walnut..."
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
          />
          <button className="button" type="submit">
            Search
          </button>
        </form>
      </section>

      {!normalizedQuery ? (
        <section className="checkout-card">
          <p className="eyebrow">Start searching</p>
          <h2>Use a keyword to explore the catalog.</h2>
          <p className="muted">
            Search terms match product names, descriptions, categories, and slugs.
          </p>
        </section>
      ) : (
        <section className="page-stack">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Results</p>
              <h2>
                {isFetching
                  ? "Refreshing results..."
                  : `${data?.total ?? 0} matches for "${normalizedQuery}"`}
              </h2>
            </div>
          </div>

          {data && data.items.length > 0 ? (
            <>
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
                    to: "/search",
                    search: {
                      q: normalizedQuery,
                      page
                    }
                  });
                }}
              />
            </>
          ) : (
            <section className="checkout-card">
              <p className="eyebrow">No matches</p>
              <h2>Nothing matched "{normalizedQuery}".</h2>
              <p className="muted">
                Try a broader term like furniture, decor, or lighting.
              </p>
            </section>
          )}
        </section>
      )}
    </div>
  );
};
