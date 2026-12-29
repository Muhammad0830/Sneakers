import { Request, Response, NextFunction } from "express";
import { fromSupabaseUrl } from "@supabase/server";
import { verifyCredentials } from "@supabase/server/core";
import { ensureUserProfile } from "../models/user";

export interface AuthenticatedUser {
  userId: string;
  email: string;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedUser | null;
}

function extractBearerToken(authHeader?: string): string | null {
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

async function verifySupabaseBearerToken(
  token: string
): Promise<AuthenticatedUser | null> {
  const supabaseUrl = process.env.SUPABASE_URL;
  const { data: authResult, error } = await verifyCredentials(
    { token, apikey: null },
    {
      auth: "user",
      ...(supabaseUrl ? { issuer: fromSupabaseUrl(supabaseUrl) } : {}),
    }
  );

  if (error || !authResult?.userClaims?.id) {
    return null;
  }

  const userId = authResult.userClaims.id;
  const email = authResult.userClaims.email ?? "";

  // user_metadata is untrusted for authorization; only used as initial profile display name on first insert
  const userMeta = authResult.userClaims.userMetadata;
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
