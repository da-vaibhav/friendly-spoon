import { Link } from "@tanstack/react-router";

import { formatPrice } from "../lib/format";
import { useCart } from "../context/cart";
import type { Product } from "../types";

type ProductCardProps = {
  product: Product;
};

export const ProductCard = ({ product }: ProductCardProps) => {
  const { addToCart } = useCart();

  return (
    <article className="product-card">
      <Link className="product-card__image-link" to="/products/$productId" params={{ productId: product.id }}>
        <img className="product-card__image" src={product.imageUrl} alt={product.name} />
      </Link>
      <div className="product-card__content">
        <div className="product-card__meta">
          <span className="badge">{product.category}</span>
          {product.featured ? <span className="badge badge--accent">Featured</span> : null}
        </div>
        <div className="product-card__heading">
          <h3>{product.name}</h3>
          <p>{formatPrice(product.priceCents)}</p>
        </div>
        <p className="muted">{product.description}</p>
        <div className="product-card__actions">
          <Link className="text-link" to="/products/$productId" params={{ productId: product.id }}>
            View details
          </Link>
          <button className="button button--secondary" type="button" onClick={() => addToCart(product)}>
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
};

