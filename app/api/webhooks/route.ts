import Stripe from "stripe";
import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { stripe } from "@/libs/stripe";

import {
  upserProductRecord,
  upsertPriceRecord,
  manageSubscriptionStatusChange,
} from "@/libs/supabaseAdmin";

const relevantEvents = new Set([
  "product.created",
  "product.updated",
  "price.created",
  "price.updated",
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
]);

export const POST = async (request: Request) => {
  const body = await request.text();

  const headersList = await headers();
  const sig = headersList.get("Stripe-Signature");

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  try {
    if (!sig || !webhookSecret) {
      return new NextResponse(
        "Missing Stripe signature or webhook secret",
        {
          status: 400,
        }
      );
    }

    event = stripe.webhooks.constructEvent(
      body,
      sig,
      webhookSecret
    );
  } catch (error: any) {
    console.log(`Webhook Error: ${error.message}`);

    return new NextResponse(
      `Webhook Error: ${error.message}`,
      {
        status: 400,
      }
    );
  }

  if (relevantEvents.has(event.type)) {
    try {
      switch (event.type) {
        case "product.created":
        case "product.updated":
          await upserProductRecord(
            event.data.object as Stripe.Product
          );
          break;

        case "price.created":
        case "price.updated":
          await upsertPriceRecord(
            event.data.object as Stripe.Price
          );
          break;

        case "customer.subscription.created":
        case "customer.subscription.updated":
        case "customer.subscription.deleted": {
          const subscription =
            event.data.object as Stripe.Subscription;

          await manageSubscriptionStatusChange(
            subscription.id,
            subscription.customer as string,
            event.type === "customer.subscription.created"
          );

          break;
        }

        case "checkout.session.completed": {
          const checkoutSession =
            event.data.object as Stripe.Checkout.Session;

          if (checkoutSession.mode === "subscription") {
            await manageSubscriptionStatusChange(
              checkoutSession.subscription as string,
              checkoutSession.customer as string,
              true
            );
          }

          break;
        }

        default:
          console.log(
            `Unhandled event type: ${event.type}`
          );
      }
    } catch (error) {
      console.log(
        "Webhook processing error:",
        error
      );

      return new NextResponse(
        "Webhook Error",
        {
          status: 400,
        }
      );
    }
  }

  return NextResponse.json(
    {
      received: true,
    },
    {
      status: 200,
    }
  );
};