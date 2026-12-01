import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Connexion | TechZone PC Gaming",
  description: "Accédez à votre compte client ou au tableau de bord administrateur.",
};

export default function LoginPage() {
  return (
    <div>
      <div className="mb-6 text-center">
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Bon retour parmi nous
        </h1>
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          Connectez-vous avec vos identifiants pour continuer
        </p>
      </div>

      <LoginForm />
    </div>
  );
}
