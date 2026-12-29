"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const client_1 = require("@prisma/client");
function resolveDatasourceUrl() {
    const rawUrl = process.env.DATABASE_URL;
    if (!rawUrl)
        return undefined;
    // Ensure transaction pooler (port 6543) always disables named prepared statements
    if (rawUrl.includes(":6543") && !rawUrl.includes("pgbouncer=true")) {
        const separator = rawUrl.includes("?") ? "&" : "?";
        return `${rawUrl}${separator}pgbouncer=true`;
    }
    return rawUrl;
}
const globalForPrisma = globalThis;
const datasourceUrl = resolveDatasourceUrl();
exports.prisma = globalForPrisma.prisma ??
    new client_1.PrismaClient(datasourceUrl
        ? {
            datasources: {
                db: { url: datasourceUrl },
            },
        }
        : undefined);
if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = exports.prisma;
}
exports.default = exports.prisma;
