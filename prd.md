# PRD — Site E-commerce Senior + Dashboard Admin

## 1. Objectif & Vision MVP
Construire une boutique e-commerce ultra-performante, sécurisée et prête pour la production, adossée à un dashboard d'administration complet.
Le projet respecte rigoureusement les normes définies dans `ai-regle.md` : architecture en couches étanches, typage strict sans concession, intégrité transactionnelle des stocks et isolation absolue des calculs financiers côté serveur.

---

## 2. Stack Technique & Décisions d'Architecture

| Domaine | Solution | Rôle & Justification |
| :--- | :--- | :--- |
| **Framework** | Next.js 16+ (App Router) | Rendu hybride (RSC pour SEO/perf + Server Actions pour mutations) |
| **Langage** | TypeScript strict | Zéro `any`, inférence Zod, typage de bout en bout |
| **Base de Données** | PostgreSQL via Prisma ORM | Modélisation relationnelle stricte, migrations versionnées, transactions atomiques |
| **UI & Design System** | Tailwind CSS v4 + Shadcn/UI | Composants accessibles (Radix UI), style modulaire, bundle minimal |
| **State Client** | Zustand | Gestion réactive et persistante du panier client |
| **Paiement** | Stripe Checkout + Webhooks | Conformité PCI-DSS, 3D Secure natif, webhook idempotent |
| **Emails Transactionnels** | Resend | Notifications instantanées de commande et confirmation client |
| **Analytics Dashboard** | Recharts | Visualisation claire du chiffre d'affaires et des volumes de commande |
| **Validation** | Zod v4 | Validation stricte et systématique des entrées de 100% des Server Actions et Route Handlers |

---

## 3. Architecture Modulaire & Conventions de Code

Conformément à `ai-regle.md`, le projet s'articule autour de 3 couches étanches :

```
src/
├── app/
│   ├── (store)/                 # Routes storefront client
│   │   ├── page.tsx             # Accueil & sélections
│   │   ├── products/            # Catalogue & filtres
│   │   │   └── [slug]/          # Fiche produit détaillée
│   │   ├── checkout/success/    # Confirmation de commande
│   │   └── layout.tsx
│   ├── (admin)/admin/           # Dashboard administrateur protégé
│   │   ├── layout.tsx           # Layout avec navigation admin & auth check
│   │   ├── page.tsx             # Overview KPI & Graphiques
│   │   ├── products/            # CRUD Produits & stocks
│   │   └── orders/              # Suivi des commandes
│   └── api/
│       └── webhooks/stripe/     # Route Handler webhook Stripe
├── actions/                     # Server Actions : Auth check + Validation Zod + Appel service
├── lib/
│   ├── db.ts                    # Instance singleton Prisma Client
│   ├── auth.ts                  # Helpers auth & requireAdmin()
│   ├── stripe.ts                # Client Stripe & helpers session
│   ├── resend.ts                # Client Resend & templates emails
│   ├── utils.ts                 # formatPrice(cents), formatters
│   └── services/                # Logique métier pure (indépendante de Next.js)
│       ├── product.service.ts
│       ├── order.service.ts
│       ├── stock.service.ts
│       └── analytics.service.ts
└── components/                  # Composants UI isolés (< 200 lignes)
    ├── store/                   # Composants storefront (Hero, ProductCard, CartDrawer)
    ├── admin/                   # Composants dashboard (Charts, DataTables, Modals)
    └── ui/                      # Composants génériques Shadcn/UI
```

---

## 4. Modèle de Données (Prisma Schema Spécifié)

### Entités Clés & Règles de Typage
- **Tous les prix sont en centimes d'euro (`Int`)** : aucun `Float` en base de données.
- **Indexation** sur les slugs, statuts de commandes et clés de recherche.

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  USER
  ADMIN
}

enum OrderStatus {
  PENDING
  PAID
  SHIPPED
  CANCELLED
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  role      Role     @default(USER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  orders    Order[]
}

model Category {
  id        String    @id @default(cuid())
  name      String
  slug      String    @unique
  products  Product[]
  createdAt DateTime  @default(now())
}

model Product {
  id           String      @id @default(cuid())
  name         String
  slug         String      @unique
  description  String
  priceInCents Int         // Stocké en centimes (ex: 4999 = 49.99€)
  stock        Int         @default(0)
  images       String[]
  isPublished  Boolean     @default(true)
  categoryId   String
  category     Category    @relation(fields: [categoryId], references: [id])
  orderItems   OrderItem[]
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt

  @@index([categoryId])
  @@index([isPublished])
}

model Order {
  id                     String      @id @default(cuid())
  orderNumber            String      @unique
  customerEmail          String
  customerName           String
  customerAddress        String?
  totalInCents           Int         // Recalculé par le serveur
  status                 OrderStatus @default(PENDING)
  stripeSessionId        String?     @unique
  stripePaymentIntentId  String?     @unique
  items                  OrderItem[]
  userId                 String?
  user                   User?       @relation(fields: [userId], references: [id], onDelete: SetNull)
  createdAt              DateTime    @default(now())
  updatedAt              DateTime    @updatedAt

  @@index([status])
  @@index([customerEmail])
}

model OrderItem {
  id              String   @id @default(cuid())
  orderId         String
  order           Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  productId       String
  product         Product  @relation(fields: [productId], references: [id])
  quantity        Int
  unitPriceInCents Int     // Prix figé à l'achat en centimes

  @@index([orderId])
  @@index([productId])
}
```

---

## 5. Fonctionnalités Détaillées du MVP

### 5.1. Boutique Client (Storefront)
1. **Page d'Accueil (`/`)** :
   - Bannière mise en avant / Value propositions.
   - Grille des nouveautés et meilleures ventes (Server Component pour chargement instantané et SEO).
2. **Catalogue & Recherche (`/products`)** :
   - Filtrage par catégorie, recherche textuelle, tri par prix (croissant/décroissant).
   - États d'interface gérés : chargement (Skeleton), liste vide, pagination.
3. **Fiche Produit Détaillée (`/products/[slug]`)** :
   - Galerie visuelle multi-images.
   - Titre, description riche, prix formaté via `formatPrice(cents)`.
   - Indicateur dynamique de disponibilité (En stock, Stock limité, Rupture).
   - Bouton d'ajout au panier sécurisé (limité par le stock max disponible).
4. **Panier Client (Drawer / Slide-over)** :
   - Stocké localement côté client avec Zustand.
   - Modification des quantités, suppression d'articles.
   - Affichage du sous-total estimé (informatif, le serveur reste la source de vérité).
5. **Tunnel de Commande (Checkout Stripe)** :
   - Déclenchement via une Server Action `createCheckoutSessionAction`.
   - Le client transmet uniquement `{ productId, quantity }[]`.
   - Le serveur charge les produits en BDD, recalcule le montant exact, vérifie les stocks disponibles, crée la session Stripe et renvoie l'URL de redirection sécurisée.
6. **Page de Succès & Suivi (`/checkout/success?session_id=...`)** :
   - Récupération de la commande validée.
   - Affichage du récapitulatif complet et du statut d'expédition.
   - Envoi de l'email de confirmation via Resend.

### 5.2. Dashboard Administrateur (`/admin`)
1. **Protection & Contrôle d'Accès** :
   - Barrière `await requireAdmin()` appliquée au niveau du layout admin, de chaque Server Action admin et de chaque Route Handler admin.
2. **Tableau de Bord / Analytics (`/admin`)** :
   - Cartes KPI : Chiffre d'affaires cumulé, Total des commandes payées, Panier moyen, Produits en alerte de stock (<= 3 unités).
   - Graphique Recharts interactif : Évolution des ventes sur 30 jours.
   - Liste des 5 dernières commandes récentes avec statut en temps réel.
3. **Gestion des Produits (`/admin/products`)** :
   - Table paginée avec recherche et filtres par statut / catégorie.
   - Formulaire de création / édition avec validation Zod (React Hook Form + `@hookform/resolvers`).
   - Gestion du stock en direct et bascule d'activation/désactivation (`isPublished`).
4. **Gestion des Commandes (`/admin/orders`)** :
   - Vue d'ensemble de toutes les commandes avec statuts clairs (`PENDING`, `PAID`, `SHIPPED`, `CANCELLED`).
   - Action de mise à jour du statut (ex: passer de `PAID` à `SHIPPED` avec horodatage).

---

## 6. Règles de Sécurité & Gestion des Cas Limites (Edge Cases)

### 6.1. Prix Serveur Inviolable
- **Menace** : Tentative d'injection ou d'altération du prix ou du montant total dans la payload client.
- **Parade** : Le client transmet exclusivement les identifiants de produits et les quantités. La fonction `createCheckoutSession` résout les prix directement depuis PostgreSQL via Prisma.

### 6.2. Décrémentation Atomique du Stock (Concurrency Lock)
- **Menace** : Deux clients tentent d'acheter simultanément la dernière unité en stock (race condition).
- **Parade** : La décrémentation est exécutée dans une transaction interactive Prisma (`prisma.$transaction`) lors de la validation du paiement avec clause stricte :
  ```typescript
  await prisma.product.update({
    where: { id: item.productId, stock: { gte: item.quantity } },
    data: { stock: { decrement: item.quantity } }
  });
  ```
  Si le stock restant est insuffisant au moment de la transaction, celle-ci échoue immédiatement et déclenche une gestion d'erreur dédiée (annulation + remboursement Stripe automatique si nécessaire).

### 6.3. Idempotence Absolue des Webhooks Stripe
- **Menace** : Stripe réémet un webhook `checkout.session.completed` plusieurs fois suite à un timeout réseau, provoquant un double décompte de stock ou de multiples commandes.
- **Parade** : 
  1. Vérification de la signature cryptographique du webhook via `stripe.webhooks.constructEvent`.
  2. Vérification de l'existence préalable d'une commande associée au `stripeSessionId` ou au `stripePaymentIntentId`. Si déjà `PAID`, la requête retourne immédiatement HTTP 200 sans ré-exécuter la logique métier.

### 6.4. Session Checkout Expirée ou Produit Épuisé
- **Scénario** : L'utilisateur ouvre Stripe Checkout, attend 12 heures, pendant lesquelles un autre client épuise le stock.
- **Parade** : Configuration de l'expiration de session Stripe (30 minutes max) et vérification finale du stock dans le webhook avant confirmation finale.

---

## 7. Périmètre MVP Verrouillé : Ce qui est INCLUS vs EXCLU

### Inclus dans le MVP (Verrouillé)
- Authentification & Rôle Admin strict (`requireAdmin()`).
- Catalogue produits dynamique avec filtres & recherche.
- Panier d'achat avec persistance locale (Zustand).
- Intégration Stripe Checkout complète avec webhooks sécurisés.
- Décrémentation atomique de stock sous transaction Prisma.
- Email de confirmation de commande via Resend.
- Dashboard Admin : Métriques CA/Commandes, CRUD Produits, Suivi des commandes.

### Exclu du MVP (Hors Scope Immédiat)
- Système multi-devises ou calcul automatique complexe de TVA internationale.
- Système de gestion d'abonnements récurrents (Stripe Billing).
- Marketplace multi-vendeurs.
- Système complexe d'avis et commentaires avec modération.
- Programme de fidélité ou cartes-cadeaux.
- Traduction i18n multi-langues.

---

## 8. Critères d'Acceptation de Livraison (Definition of Done)
1. **Code & Types** : `npm run build` et `npm run lint` s'exécutent sans aucune erreur ni avertissement. Aucun `any` dans le codebase.
2. **Sécurité Admin** : Aucune URL ou Server Action sous `/admin` n'est accessible sans authentification admin vérifiée.
3. **Paiement Réel / Sandbox** : Une commande passée en mode test Stripe génère la session au centime près, valide le webhook, décrémente le stock atomiquement en BDD, crée l'enregistrement `Order` et déclenche l'email Resend.
4. **UI & Responsiveness** : Navigation fluide sur mobile, tablette et desktop avec composants Shadcn/UI conformes aux règles de lisibilité et de performance.
