import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Inscription | TechZone PC Gaming",
  description: "Créez votre compte client en quelques instants.",
};

export default function RegisterPage() {
  return (
    <div>
      <div className="mb-6 text-center">
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Créer un compte
        </h1>
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          Rejoignez TechZone pour suivre vos commandes
        </p>
      </div>

      <RegisterForm />
    </div>
  );
}
