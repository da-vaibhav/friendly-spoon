import { Link, Outlet, useRouterState } from "@tanstack/react-router";

import { CartPanel } from "./cart-panel";
import { useCart } from "../context/cart";

export const AppShell = () => {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { itemCount } = useCart();

  return (
    <div className="app-shell">
      <header className="site-header">
        <div>
          <p className="eyebrow">Northstar Store</p>
          <h1>Simple goods for quieter spaces.</h1>
        </div>
        <nav className="site-nav">
          <Link
            className={pathname === "/" ? "site-nav__link is-active" : "site-nav__link"}
            to="/"
            search={{ category: "All", page: 1 }}
          >
            Storefront
          </Link>
          <Link
            className={
              pathname.startsWith("/search") ? "site-nav__link is-active" : "site-nav__link"
            }
            to="/search"
            search={{ q: "", page: 1 }}
          >
            Search
          </Link>
          <Link
            className={
              pathname.startsWith("/featured") ? "site-nav__link is-active" : "site-nav__link"
            }
            to="/featured"
            search={{ page: 1 }}
          >
            Featured
          </Link>
          <Link
            className={pathname === "/checkout" ? "site-nav__link is-active" : "site-nav__link"}
            to="/checkout"
          >
            Checkout ({itemCount})
          </Link>
        </nav>
      </header>

      <div className="layout">
        <main className="content">
          <Outlet />
        </main>
        <CartPanel />
      </div>
    </div>
  );
};
