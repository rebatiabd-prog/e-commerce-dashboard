import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY || "sk_test_dummy_key_for_development";

export const stripe = new Stripe(stripeSecretKey);
