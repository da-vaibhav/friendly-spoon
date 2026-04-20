import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";

import { initializeDatabase, pool } from "./db.js";
import { env } from "./env.js";
import {
  getCategories,
  getProductById,
  listProducts,
  searchProducts
} from "./product-repository.js";

const app = new Hono();
const pageSize = 50;

const parsePage = (value: string | undefined): number => {
  const parsed = Number.parseInt(value ?? "1", 10);
  return Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
};

app.use(
  "*",
  cors({
    origin: (origin) => {
      if (!origin) {
        return origin;
      }

      return env.corsOrigins.includes(origin) ? origin : env.corsOrigins[0];
    }
  })
);

app.get("/health", (c) =>
  c.json({
    ok: true
  })
);

app.get("/api/products", async (c) => {
  const category = c.req.query("category");
  const featuredParam = c.req.query("featured");
  const page = parsePage(c.req.query("page"));
  const featured =
    featuredParam === undefined ? undefined : featuredParam.toLowerCase() === "true";
  const filters: { category?: string; featured?: boolean } = {};

  if (category) {
    filters.category = category;
  }

  if (featured !== undefined) {
    filters.featured = featured;
  }

  const [{ items, total }, categories] = await Promise.all([
    listProducts(filters, { page, pageSize }),
    getCategories()
  ]);

  return c.json({
    items,
    categories,
    pagination: {
      page,
      pageSize,
      totalItems: total,
      totalPages: Math.max(1, Math.ceil(total / pageSize))
    }
  });
});

app.get("/api/products/:id", async (c) => {
  const product = await getProductById(c.req.param("id"));

  if (!product) {
    return c.json(
      {
        message: "Product not found"
      },
      404
    );
  }

  return c.json(product);
});

app.get("/api/search", async (c) => {
  const query = (c.req.query("q") ?? "").trim();
  const page = parsePage(c.req.query("page"));
  const { items, total } = await searchProducts(query, { page, pageSize });

  return c.json({
    query,
    total,
    items,
    pagination: {
      page,
      pageSize,
      totalItems: total,
      totalPages: Math.max(1, Math.ceil(total / pageSize))
    }
  });
});

const shutdown = async (): Promise<void> => {
  await pool.end();
  process.exit(0);
};

const start = async (): Promise<void> => {
  await initializeDatabase();

  serve(
    {
      fetch: app.fetch,
      port: env.port
    },
    (info) => {
      console.log(`API running at http://localhost:${info.port}`);
    }
  );
};

process.on("SIGINT", () => {
  void shutdown();
});

process.on("SIGTERM", () => {
  void shutdown();
});

start().catch((error) => {
  console.error("Failed to start API", error);
  process.exit(1);
});
