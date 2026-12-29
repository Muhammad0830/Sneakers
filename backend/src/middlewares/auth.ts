import { Request, Response, NextFunction } from "express";
import { ensureUserProfile } from "../models/user";

export interface AuthenticatedUser {
  userId: string;
  email: string;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedUser | null;
}

type JoseModule = typeof import("jose", {
  with: { "resolution-mode": "import" }
});
type RemoteJWKSet = ReturnType<JoseModule["createRemoteJWKSet"]>;

let joseModulePromise: Promise<JoseModule> | null = null;
let cachedJwksUrl: string | null = null;
let cachedJwks: RemoteJWKSet | null = null;

function loadJose(): Promise<JoseModule> {
  if (!joseModulePromise) {
    joseModulePromise = import("jose") as Promise<JoseModule>;
  }
  return joseModulePromise;
}

function resolveJwksUrl(): string {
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

function resolveIssuer(): string | undefined {
  const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  return supabaseUrl ? `${supabaseUrl}/auth/v1` : undefined;
}

async function getJwks(): Promise<RemoteJWKSet> {
  const jwksUrl = resolveJwksUrl();
  if (!cachedJwks || cachedJwksUrl !== jwksUrl) {
    const { createRemoteJWKSet } = await loadJose();
    cachedJwks = createRemoteJWKSet(new URL(jwksUrl));
    cachedJwksUrl = jwksUrl;
  }
  return cachedJwks;
}

function extractBearerToken(authHeader?: string): string | null {
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

async function verifySupabaseBearerToken(
  token: string
): Promise<AuthenticatedUser | null> {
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
  const userMeta =
    payload.user_metadata && typeof payload.user_metadata === "object"
      ? (payload.user_metadata as Record<string, unknown>)
      : undefined;
  const initialName =
    typeof userMeta?.name === "string"
      ? userMeta.name
      : typeof userMeta?.full_name === "string"
      ? userMeta.full_name
      : null;

  await ensureUserProfile(userId, email, initialName);

  return { userId, email };
}

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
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
  } catch (_err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

export async function optionalAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) {
  try {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      req.user = null;
      return next();
    }

    const verifiedUser = await verifySupabaseBearerToken(token);
    req.user = verifiedUser;
    return next();
  } catch (_err) {
    req.user = null;
    return next();
  }
}
