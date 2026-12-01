import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { markOrderAsPaid } from "@/lib/services/order.service";
import Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  try {
    if (!signature || !webhookSecret) {
      console.warn("Webhook Stripe reçu sans signature ou secret configuré.");
      return NextResponse.json(
        { error: "Signature webhook manquante ou non configurée." },
        { status: 400 }
      );
    }

    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur de validation de signature";
    console.error("Échec de vérification du webhook Stripe:", message);
    return NextResponse.json({ error: message }, { status: 400 });
  }

  // Traitement exclusif et sécurisé de checkout.session.completed
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    try {
      const paymentIntentId =
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id;

      await markOrderAsPaid(session.id, paymentIntentId);
      console.log(`Commande validée pour la session Stripe ${session.id}`);
    } catch (error) {
      console.error(
        `Erreur lors du traitement de la session Stripe ${session.id}:`,
        error
      );
      return NextResponse.json(
        { error: "Erreur lors de la validation de commande en base" },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
