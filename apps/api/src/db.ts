import { faker } from "@faker-js/faker";
import { Pool } from "pg";

import { env } from "./env.js";
import type { Product } from "./types.js";

const schemaSql = `
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
    category TEXT NOT NULL,
    image_url TEXT NOT NULL,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    inventory INTEGER NOT NULL DEFAULT 0 CHECK (inventory >= 0)
  );
`;

const toSlug = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const createSeedProducts = (): Product[] => {
  faker.seed(20260419);

  return Array.from({ length: 10_000 }, (_, index) => {
    const name = faker.commerce.productName();
    const slug = `${toSlug(name)}-${index + 1}`;
    const department = faker.commerce.department();
    const price = faker.commerce.price({ min: 24, max: 240, dec: 0 });

    return {
      id: `prod_${slug}`,
      slug,
      name,
      description: faker.commerce.productDescription(),
      priceCents: Number(price) * 100,
      category: department,
      imageUrl: `https://picsum.photos/seed/${slug}/1200/900`,
      featured: faker.datatype.boolean({ probability: 0.35 }),
      inventory: faker.number.int({ min: 4, max: 36 })
    };
  });
};

const seedProducts = createSeedProducts();

export const pool = new Pool({
  connectionString: env.databaseUrl
});

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

const seedIfEmpty = async (): Promise<void> => {
  const { rows } = await pool.query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM products"
  );

  if (Number(rows[0]?.count ?? "0") > 0) {
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const product of seedProducts) {
      await client.query(
        `
          INSERT INTO products (
            id,
            slug,
            name,
            description,
            price_cents,
            category,
            image_url,
            featured,
            inventory
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        `,
        [
          product.id,
          product.slug,
          product.name,
          product.description,
          product.priceCents,
          product.category,
          product.imageUrl,
          product.featured,
          product.inventory
        ]
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const initializeDatabase = async (): Promise<void> => {
  const maxAttempts = 12;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await pool.query(schemaSql);
      await seedIfEmpty();
      return;
    } catch (error) {
      if (attempt === maxAttempts) {
        throw error;
      }

      console.error(
        `Database connection attempt ${attempt}/${maxAttempts} failed. Retrying...`
      );
      await sleep(2_000);
    }
  }
};
