import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { verifySessionToken } from "@/lib/session";
import type { AuthenticatedUser } from "@/types";

export class UnauthorizedError extends Error {
  constructor(message: string = "Authentification requise pour accéder à cette ressource.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  constructor(message: string = "Accès refusé : privilèges administrateur requis.") {
    super(message);
    this.name = "ForbiddenError";
  }
}

/**
 * Récupère l'utilisateur actuellement connecté via le cookie sécurisé.
 */
export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_session")?.value;

    if (!token) {
      return null;
    }

    const session = await verifySessionToken(token);
    if (!session) {
      return null;
    }

    const user = await db.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    if (!user) {
      return null;
    }

    return user;
  } catch (error) {
    if ((error as { digest?: string })?.digest === "DYNAMIC_SERVER_USAGE") {
      throw error;
    }
    console.error("Erreur lors de la vérification de la session :", error);
    return null;
  }
}

/**
 * Garantit qu'un utilisateur est authentifié, sinon lève une exception.
 */
export async function requireAuth(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new UnauthorizedError();
  }
  return user;
}

/**
 * RÈGLE D'OR DE SÉCURITÉ :
 * Toute Server Action ou page admin DOIT débuter par `await requireAdmin()`.
 */
export async function requireAdmin(): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (user.role !== "ADMIN") {
    throw new ForbiddenError();
  }
  return user;
}
