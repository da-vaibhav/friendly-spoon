type AppEnv = {
  port: number;
  databaseUrl: string;
  corsOrigins: string[];
};

const parsePort = (value: string | undefined): number => {
  if (!value) {
    return 3001;
  }

  const port = Number.parseInt(value, 10);
  if (Number.isNaN(port) || port <= 0) {
    throw new Error(`Invalid PORT value: ${value}`);
  }

  return port;
};

const parseOrigins = (value: string | undefined): string[] => {
  const rawOrigins = value ?? "http://localhost:5173,http://localhost:8080";
  return rawOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const env: AppEnv = {
  port: parsePort(process.env.PORT),
  databaseUrl:
    process.env.DATABASE_URL ??
    "postgres://postgres:postgres@localhost:5432/storefront",
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN)
};

