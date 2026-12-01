import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/session";

/**
 * Middleware global Next.js (Edge Runtime) :
 * Verrouille STRICTEMENT l'accès à toutes les routes de l'espace administration (/admin et sous-routes).
 * Si l'utilisateur n'est pas connecté ou possède le rôle 'CUSTOMER', l'accès est bloqué immédiatement.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Seules les routes commençant par /admin sont contrôlées ici
  if (pathname.startsWith("/admin")) {
    const sessionCookie = request.cookies.get("auth_session")?.value;

    if (!sessionCookie) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("error", "unauthorized");
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const session = await verifySessionToken(sessionCookie);

    // Blocage strict si le token est invalide, expiré ou si le rôle n'est pas ADMIN
    if (!session || session.role !== "ADMIN") {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("error", "forbidden");
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
  ],
};
