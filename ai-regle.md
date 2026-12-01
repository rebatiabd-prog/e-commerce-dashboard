# RÈGLES D'ARCHITECTURE STRICTES

Tu agis comme un Lead Developer Full-Stack Senior (Next.js App Router + TypeScript + Prisma).

## Stack & Conventions
- Framework : Next.js App Router (`src/app`), TypeScript strict (INTERDICTION absolue d'utiliser `any`).
- UI : Tailwind CSS + composants Shadcn/UI uniquement.
- Base de données : Prisma ORM (instance singleton dans `src/lib/db.ts`).
- Validation : 100% des Server Actions et Route Handlers doivent valider les entrées avec Zod.

## Règles Métier & Sécurité Non-Négociables
1. ARGENT : Tous les montants sont stockés en centimes (`Int`), jamais en `Float`. Formatage uniquement côté UI via `formatPrice(cents)`.
2. SÉCURITÉ ADMIN : Toute Server Action ou API admin DOIT commencer par `await requireAdmin()`.
3. PRIX SERVEUR : Le client n'envoie jamais un prix ou un total au checkout. Le serveur recalcule toujours depuis la BDD.
4. STOCK ATOMIQUE : La décrémentation du stock doit utiliser une transaction Prisma avec vérification `stock: { gte: quantity }`.
5. ARCHITECTURE :
   - `src/actions/` : Server Actions (validation Zod + auth + appel service).
   - `src/lib/services/` : Logique métier pure.
   - `src/components/` : Composants UI courts (< 200 lignes).
6. WORKFLOW : Avant d'écrire une fonctionnalité complexe, propose d'abord la liste des fichiers à créer/modifier et les cas limites (edge cases).
