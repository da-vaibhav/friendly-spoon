import { FormEvent, useState } from "react";
import { Link } from "@tanstack/react-router";

import { useCart } from "../context/cart";
import { formatPrice } from "../lib/format";

export const CheckoutPage = () => {
  const { lines, subtotalCents, clearCart } = useCart();
  const [complete, setComplete] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setComplete(true);
    clearCart();
  };

  if (complete) {
    return (
      <section className="checkout-card">
        <p className="eyebrow">Order placed</p>
        <h2>Thanks for your order.</h2>
        <p className="muted">
          This is a demo checkout flow, so the order stays local to the app.
        </p>
        <Link className="button" to="/" search={{ category: "All", page: 1 }}>
          Return to storefront
        </Link>
      </section>
    );
  }

  if (lines.length === 0) {
    return (
      <section className="checkout-card">
        <p className="eyebrow">Checkout</p>
        <h2>Your cart is empty.</h2>
        <p className="muted">Add a few products before checking out.</p>
        <Link className="button" to="/" search={{ category: "All", page: 1 }}>
          Browse products
        </Link>
      </section>
    );
  }

  return (
    <section className="checkout-grid">
      <form className="checkout-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Checkout</p>
        <h2>Shipping details</h2>
        <label>
          Full name
          <input name="name" required />
        </label>
        <label>
          Email
          <input name="email" type="email" required />
        </label>
        <label>
          Address
          <textarea name="address" rows={4} required />
        </label>
        <button className="button" type="submit">
          Place order
        </button>
      </form>

      <aside className="checkout-card">
        <p className="eyebrow">Summary</p>
        <h2>{lines.length} lines</h2>
        <ul className="summary-list">
          {lines.map((line) => (
            <li key={line.product.id}>
              <span>
                {line.product.name} x {line.quantity}
              </span>
              <strong>{formatPrice(line.product.priceCents * line.quantity)}</strong>
            </li>
          ))}
        </ul>
        <div className="summary-total">
          <span>Subtotal</span>
          <strong>{formatPrice(subtotalCents)}</strong>
        </div>
      </aside>
    </section>
  );
};
