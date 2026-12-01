"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { loginSchema, registerSchema } from "@/validations/auth";
import { authenticateUser, registerUser, AuthError } from "@/lib/services/user.service";
import { createSessionToken } from "@/lib/session";

export interface AuthActionResult {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

/**
 * Server Action pour la connexion utilisateur (Admin ou Client).
 * 100% validée avec Zod, cookie sécurisé httpOnly.
 */
export async function loginAction(
  _prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  const rawData = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const validation = loginSchema.safeParse(rawData);
  if (!validation.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs dans le formulaire.",
      fieldErrors: validation.error.flatten().fieldErrors,
    };
  }

  let redirectPath: string | null = null;

  try {
    const user = await authenticateUser(validation.data);
    const token = await createSessionToken(user.id, user.role);

    const cookieStore = await cookies();
    cookieStore.set("auth_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 jours
      path: "/",
    });

    redirectPath = user.role === "ADMIN" ? "/admin" : "/";
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    console.error("Erreur serveur lors de la connexion :", error);
    return { success: false, error: "Une erreur inattendue est survenue." };
  }

  if (redirectPath) {
    redirect(redirectPath);
  }

  return { success: true };
}

/**
 * Server Action pour l'inscription d'un nouveau client.
 */
export async function registerAction(
  _prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  const rawData = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const validation = registerSchema.safeParse(rawData);
  if (!validation.success) {
    return {
      success: false,
      error: "Veuillez corriger les erreurs dans le formulaire.",
      fieldErrors: validation.error.flatten().fieldErrors,
    };
  }

  let redirectPath: string | null = null;

  try {
    const user = await registerUser(validation.data);
    const token = await createSessionToken(user.id, user.role);

    const cookieStore = await cookies();
    cookieStore.set("auth_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    redirectPath = "/";
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    console.error("Erreur serveur lors de l'inscription :", error);
    return { success: false, error: "Une erreur inattendue est survenue." };
  }

  if (redirectPath) {
    redirect(redirectPath);
  }

  return { success: true };
}

/**
 * Déconnexion de l'utilisateur avec suppression du cookie de session.
 */
export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("auth_session");
  redirect("/login");
}
