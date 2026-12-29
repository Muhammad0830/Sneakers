"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
exports.optionalAuth = optionalAuth;
const server_1 = require("@supabase/server");
const core_1 = require("@supabase/server/core");
const user_1 = require("../models/user");
function extractBearerToken(authHeader) {
    if (!authHeader)
        return null;
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    return match ? match[1].trim() : null;
}
async function verifySupabaseBearerToken(token) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const { data: authResult, error } = await (0, core_1.verifyCredentials)({ token, apikey: null }, {
        auth: "user",
        ...(supabaseUrl ? { issuer: (0, server_1.fromSupabaseUrl)(supabaseUrl) } : {}),
    });
    if (error || !authResult?.userClaims?.id) {
        return null;
    }
    const userId = authResult.userClaims.id;
    const email = authResult.userClaims.email ?? "";
    // user_metadata is untrusted for authorization; only used as initial profile display name on first insert
    const userMeta = authResult.userClaims.userMetadata;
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
