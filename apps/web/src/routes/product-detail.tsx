import { Link, useParams } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { useCart } from "../context/cart";
import { formatPrice } from "../lib/format";
import { productQuery } from "../lib/queries";

export const ProductDetailPage = () => {
  const { productId } = useParams({ from: "/products/$productId" });
  const { data: product } = useSuspenseQuery(productQuery(productId));
  const { addToCart } = useCart();

  return (
    <article className="product-detail">
      <Link className="text-link" to="/" search={{ category: "All", page: 1 }}>
        Back to storefront
      </Link>

      <div className="product-detail__grid">
        <img className="product-detail__image" src={product.imageUrl} alt={product.name} />
        <div className="product-detail__content">
          <div className="product-card__meta">
            <span className="badge">{product.category}</span>
            {product.featured ? <span className="badge badge--accent">Featured</span> : null}
          </div>
          <h2>{product.name}</h2>
          <p className="product-detail__price">{formatPrice(product.priceCents)}</p>
          <p className="muted">{product.description}</p>
          <p className="muted">In stock: {product.inventory}</p>
          <button className="button" type="button" onClick={() => addToCart(product)}>
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
};
