import type {
  User,
  Category,
  Product,
  ProductVariant,
  Coupon,
  Order,
  OrderItem,
  Role,
  OrderStatus,
  DiscountType,
} from "@prisma/client";

// Ré-export des types et énumérations Prisma
export type {
  User,
  Category,
  Product,
  ProductVariant,
  Coupon,
  Order,
  OrderItem,
  Role,
  OrderStatus,
  DiscountType,
};

/**
 * Produit complet avec sa catégorie et ses variantes.
 */
export type ProductWithDetails = Product & {
  category: Category;
  variants: ProductVariant[];
};

export interface CategoryWithCount extends Category {
  _count: {
    products: number;
  };
}

/**
 * Variante avec les métadonnées de son produit parent.
 */
export type ProductVariantWithProduct = ProductVariant & {
  product: Product;
};

/**
 * Commande complète avec articles, variantes, coupon et utilisateur optionnel.
 */
export type OrderWithDetails = Order & {
  items: (OrderItem & {
    product: Product;
    variant: ProductVariant;
  })[];
  coupon?: Coupon | null;
  user?: User | null;
};

/**
 * Représentation d'un article dans le panier client.
 */
export interface CartItem {
  productId: string;
  variantId: string;
  name: string;
  variantName: string;
  sku: string;
  priceInCents: number; // Affichage indicatif client (revalidé serveur)
  image?: string;
  quantity: number;
  stockAvailable: number;
}

/**
 * Données minimales envoyées par le client pour initier le checkout.
 * RÈGLE DE SÉCURITÉ : Aucun montant ni prix ne transite ici.
 */
export interface CheckoutItemPayload {
  productId: string;
  variantId: string;
  quantity: number;
}

/**
 * Récapitulatif d'un code promotionnel validé.
 */
export interface ValidatedCouponResult {
  couponId: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  discountInCents: number;
}

/**
 * Calcul financier certifié par le serveur (BDD source de vérité).
 */
export interface ServerOrderCalculation {
  subtotalInCents: number;
  discountInCents: number;
  shippingInCents: number;
  totalInCents: number;
  appliedCoupon?: ValidatedCouponResult | null;
  resolvedItems: {
    productId: string;
    variantId: string;
    productName: string;
    variantName: string;
    sku: string;
    unitPriceInCents: number;
    quantity: number;
    totalPriceInCents: number;
  }[];
}

/**
 * Utilisateur authentifié en session.
 */
export interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string | null;
  role: Role;
}
