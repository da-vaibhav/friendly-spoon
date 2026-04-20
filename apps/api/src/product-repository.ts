import { pool } from "./db.js";
import type { Product } from "./types.js";

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price_cents: number;
  category: string;
  image_url: string;
  featured: boolean;
  inventory: number;
};

const mapRow = (row: ProductRow): Product => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  description: row.description,
  priceCents: row.price_cents,
  category: row.category,
  imageUrl: row.image_url,
  featured: row.featured,
  inventory: row.inventory
});

type ProductFilters = {
  category?: string;
  featured?: boolean;
};

type PaginationOptions = {
  page: number;
  pageSize: number;
};

type PaginatedProducts = {
  items: Product[];
  total: number;
};

const buildFilterQuery = (filters: ProductFilters): {
  whereClause: string;
  values: Array<string | boolean>;
} => {
  const clauses: string[] = [];
  const values: Array<string | boolean> = [];

  if (filters.category) {
    values.push(filters.category);
    clauses.push(`category = $${values.length}`);
  }

  if (typeof filters.featured === "boolean") {
    values.push(filters.featured);
    clauses.push(`featured = $${values.length}`);
  }

  return {
    whereClause: clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "",
    values
  };
};

export const listProducts = async (filters: {
  category?: string;
  featured?: boolean;
}, pagination: PaginationOptions): Promise<PaginatedProducts> => {
  const { whereClause, values } = buildFilterQuery(filters);
  const offset = (pagination.page - 1) * pagination.pageSize;
  const paginationValues = [...values, pagination.pageSize, offset];
  const query = `
    SELECT
      id,
      slug,
      name,
      description,
      price_cents,
      category,
      image_url,
      featured,
      inventory
    FROM products
    ${whereClause}
    ORDER BY featured DESC, name ASC
    LIMIT $${values.length + 1}
    OFFSET $${values.length + 2}
  `;

  const countQuery = `
    SELECT COUNT(*)::int AS total
    FROM products
    ${whereClause}
  `;

  const [{ rows }, { rows: countRows }] = await Promise.all([
    pool.query<ProductRow>(query, paginationValues),
    pool.query<{ total: number }>(countQuery, values)
  ]);

  return {
    items: rows.map(mapRow),
    total: countRows[0]?.total ?? 0
  };
};

export const getProductById = async (id: string): Promise<Product | null> => {
  const { rows } = await pool.query<ProductRow>(
    `
      SELECT
        id,
        slug,
        name,
        description,
        price_cents,
        category,
        image_url,
        featured,
        inventory
      FROM products
      WHERE id = $1 OR slug = $1
      LIMIT 1
    `,
    [id]
  );

  return rows[0] ? mapRow(rows[0]) : null;
};

export const getCategories = async (): Promise<string[]> => {
  const { rows } = await pool.query<{ category: string }>(
    `
      SELECT DISTINCT category
      FROM products
      ORDER BY category ASC
    `
  );

  return rows.map((row) => row.category);
};

export const searchProducts = async (
  searchTerm: string,
  pagination: PaginationOptions
): Promise<PaginatedProducts> => {
  const normalizedTerm = searchTerm.trim();
  if (!normalizedTerm) {
    return {
      items: [],
      total: 0
    };
  }

  const offset = (pagination.page - 1) * pagination.pageSize;

  const [{ rows }, { rows: countRows }] = await Promise.all([
    pool.query<ProductRow>(
      `
        SELECT
          id,
          slug,
          name,
          description,
          price_cents,
          category,
          image_url,
          featured,
          inventory
        FROM products
        WHERE
          name ILIKE $1
          OR description ILIKE $1
          OR category ILIKE $1
          OR slug ILIKE $1
        ORDER BY featured DESC, name ASC
        LIMIT $2
        OFFSET $3
      `,
      [`%${normalizedTerm}%`, pagination.pageSize, offset]
    ),
    pool.query<{ total: number }>(
      `
        SELECT COUNT(*)::int AS total
        FROM products
        WHERE
          name ILIKE $1
          OR description ILIKE $1
          OR category ILIKE $1
          OR slug ILIKE $1
      `,
      [`%${normalizedTerm}%`]
    )
  ]);

  return {
    items: rows.map(mapRow),
    total: countRows[0]?.total ?? 0
  };
};
