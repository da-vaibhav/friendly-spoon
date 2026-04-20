export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  category: string;
  imageUrl: string;
  featured: boolean;
  inventory: number;
};

export type ProductListResponse = {
  items: Product[];
  categories: string[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
};

export type SearchResponse = {
  query: string;
  total: number;
  items: Product[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
};

export type CartLine = {
  product: Product;
  quantity: number;
};
