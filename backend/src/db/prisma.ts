import { PrismaClient } from "@prisma/client";

function resolveDatasourceUrl(): string | undefined {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) return undefined;

  // Ensure transaction pooler (port 6543) always disables named prepared statements
  if (rawUrl.includes(":6543") && !rawUrl.includes("pgbouncer=true")) {
    const separator = rawUrl.includes("?") ? "&" : "?";
    return `${rawUrl}${separator}pgbouncer=true`;
  }
  return rawUrl;
}

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

const datasourceUrl = resolveDatasourceUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient(
    datasourceUrl
      ? {
          datasources: {
            db: { url: datasourceUrl },
          },
        }
      : undefined
  );

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
