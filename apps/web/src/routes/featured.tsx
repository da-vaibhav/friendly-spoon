import { useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";

import { PaginationControls } from "../components/pagination-controls";
import { ProductCard } from "../components/product-card";
import { productsQuery } from "../lib/queries";

export const FeaturedPage = () => {
  const search = useSearch({ from: "/featured" });
  const navigate = useNavigate({ from: "/featured" });

  const { data } = useSuspenseQuery(
    productsQuery({
      featured: true,
      page: search.page
    })
  );

  return (
    <div className="page-stack">
      <section className="hero">
        <div>
          <p className="eyebrow">Featured</p>
          <h2>The standout pieces in the catalog.</h2>
          <p className="muted">
            A dedicated view for highlighted products, paginated in clean sets of 50.
          </p>
        </div>
      </section>

      <section className="page-stack">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Featured collection</p>
            <h2>{data.pagination.totalItems} highlighted products</h2>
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
              to: "/featured",
              search: { page }
            });
          }}
        />
      </section>
    </div>
  );
};
