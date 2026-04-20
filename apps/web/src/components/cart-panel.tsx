import { Link } from "@tanstack/react-router";

import { useCart } from "../context/cart";
import { formatPrice } from "../lib/format";

export const CartPanel = () => {
  const { lines, itemCount, subtotalCents, addToCart, decrementLine, removeLine } =
    useCart();

  return (
    <aside className="cart-panel">
      <div className="cart-panel__header">
        <div>
          <p className="eyebrow">Cart</p>
          <h2>{itemCount} items</h2>
        </div>
        <p className="cart-panel__total">{formatPrice(subtotalCents)}</p>
      </div>

      {lines.length === 0 ? (
        <div className="empty-state">
          <p>Your cart is empty. Add a few essentials to see them here.</p>
        </div>
      ) : (
        <>
          <ul className="cart-panel__lines">
            {lines.map((line) => (
              <li key={line.product.id} className="cart-line">
                <img src={line.product.imageUrl} alt={line.product.name} />
                <div className="cart-line__content">
                  <div>
                    <strong>{line.product.name}</strong>
                    <p className="muted">{formatPrice(line.product.priceCents)}</p>
                  </div>
                  <div className="cart-line__actions">
                    <button type="button" onClick={() => decrementLine(line.product.id)}>
                      -
                    </button>
                    <span>{line.quantity}</span>
                    <button type="button" onClick={() => addToCart(line.product)}>
                      +
                    </button>
                    <button type="button" className="text-link" onClick={() => removeLine(line.product.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Link className="button" to="/checkout">
            Continue to checkout
          </Link>
        </>
      )}
    </aside>
  );
};

