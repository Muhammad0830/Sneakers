"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
exports.optionalAuth = optionalAuth;
const user_1 = require("../models/user");
let joseModulePromise = null;
let cachedJwksUrl = null;
let cachedJwks = null;
function loadJose() {
    if (!joseModulePromise) {
        joseModulePromise = import("jose");
    }
    return joseModulePromise;
}
function resolveJwksUrl() {
    const explicitJwksUrl = process.env.SUPABASE_JWKS_URL?.trim();
    if (explicitJwksUrl) {
        return explicitJwksUrl;
    }
    const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
    if (supabaseUrl) {
        return `${supabaseUrl}/auth/v1/.well-known/jwks.json`;
    }
    throw new Error("Missing SUPABASE_JWKS_URL or SUPABASE_URL");
}
function resolveIssuer() {
    const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
    return supabaseUrl ? `${supabaseUrl}/auth/v1` : undefined;
}
async function getJwks() {
    const jwksUrl = resolveJwksUrl();
    if (!cachedJwks || cachedJwksUrl !== jwksUrl) {
        const { createRemoteJWKSet } = await loadJose();
        cachedJwks = createRemoteJWKSet(new URL(jwksUrl));
        cachedJwksUrl = jwksUrl;
    }
    return cachedJwks;
}
function extractBearerToken(authHeader) {
    if (!authHeader)
        return null;
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    return match ? match[1].trim() : null;
}
async function verifySupabaseBearerToken(token) {
    const [{ jwtVerify }, jwks] = await Promise.all([loadJose(), getJwks()]);
    const issuer = resolveIssuer();
    const { payload } = await jwtVerify(token, jwks, {
        ...(issuer ? { issuer } : {}),
        audience: "authenticated",
    });
    const userId = typeof payload.sub === "string" ? payload.sub : null;
    if (!userId) {
        return null;
    }
    const email = typeof payload.email === "string" ? payload.email : "";
    // user_metadata is untrusted for authorization; only used as initial profile display name on first insert
    const userMeta = payload.user_metadata && typeof payload.user_metadata === "object"
        ? payload.user_metadata
        : undefined;
    const initialName = typeof userMeta?.name === "string"
        ? userMeta.name
        : typeof userMeta?.full_name === "string"
            ? userMeta.full_name
            : null;
    await (0, user_1.ensureUserProfile)(userId, email, initialName);
    return { userId, email };
}
async function requireAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ message: "Missing Authorization header" });
        }
        const token = extractBearerToken(authHeader);
        if (!token) {
            return res.status(401).json({ message: "Missing token" });
        }
        const verifiedUser = await verifySupabaseBearerToken(token);
        if (!verifiedUser) {
            return res.status(401).json({ message: "Invalid or expired token" });
        }
        req.user = verifiedUser;
        return next();
    }
    catch (_err) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}
async function optionalAuth(req, _res, next) {
    try {
        const token = extractBearerToken(req.headers.authorization);
        if (!token) {
            req.user = null;
            return next();
        }
        const verifiedUser = await verifySupabaseBearerToken(token);
        req.user = verifiedUser;
        return next();
    }
    catch (_err) {
        req.user = null;
        return next();
    }
}
