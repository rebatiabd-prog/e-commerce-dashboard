import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/security";
import type { RegisterInput, LoginInput } from "@/validations/auth";
import type { AuthenticatedUser } from "@/types";
import { Role } from "@prisma/client";

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

/**
 * Inscription d'un nouvel utilisateur client.
 */
export async function registerUser(input: RegisterInput): Promise<AuthenticatedUser> {
  const normalizedEmail = input.email.trim().toLowerCase();

  const existingUser = await db.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    throw new AuthError("Cette adresse email est déjà associée à un compte.");
  }

  const passwordHash = hashPassword(input.password);

  const newUser = await db.user.create({
    data: {
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: Role.CUSTOMER,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  return newUser;
}

/**
 * Authentification d'un utilisateur par email et mot de passe.
 */
export async function authenticateUser(input: LoginInput): Promise<AuthenticatedUser> {
  const normalizedEmail = input.email.trim().toLowerCase();

  const user = await db.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user || !user.passwordHash) {
    throw new AuthError("Identifiants incorrects. Veuillez vérifier votre saisie.");
  }

  const isPasswordValid = verifyPassword(input.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AuthError("Identifiants incorrects. Veuillez vérifier votre saisie.");
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}
