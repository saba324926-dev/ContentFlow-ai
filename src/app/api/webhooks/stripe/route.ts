// app/api/webhooks/stripe/route.ts
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = headers().get("Stripe-Signature") as string;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error: any) {
    console.error("Webhook signature verification failed:", error.message);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  const session = event.data.object as Stripe.Checkout.Session;

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const subscription = await stripe.subscriptions.retrieve(
          session.subscription as string
        );

        const workspaceId = session.metadata?.workspaceId;

        if (!workspaceId) {
          throw new Error("Workspace ID not found in metadata");
        }

        // Get plan details from price ID
        const priceId = subscription.items.data[0].price.id;
        const planDetails = getPlanFromPriceId(priceId);

        // Update workspace
        await prisma.workspace.update({
          where: { id: workspaceId },
          data: {
            stripeCustomerId: subscription.customer as string,
            stripeSubscriptionId: subscription.id,
            stripePriceId: priceId,
            stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
            plan: planDetails.plan,
            credits: {
              increment: planDetails.credits,
            },
          },
        });

        // Create credit transaction
        const workspace = await prisma.workspace.findUnique({
          where: { id: workspaceId },
        });

        if (workspace) {
          await prisma.creditTransaction.create({
            data: {
              userId: workspace.ownerId,
              workspaceId: workspaceId,
              amount: planDetails.credits,
              type: "SUBSCRIPTION",
              description: `${planDetails.plan} plan subscription - Monthly credits`,
              metadata: {
                subscriptionId: subscription.id,
                priceId: priceId,
              },
            },
          });
        }

        break;
      }

      case "invoice.payment_succeeded": {
        const subscription = await stripe.subscriptions.retrieve(
          session.subscription as string
        );

        const workspace = await prisma.workspace.findUnique({
          where: {
            stripeSubscriptionId: subscription.id,
          },
        });

        if (workspace) {
          const priceId = subscription.items.data[0].price.id;
          const planDetails = getPlanFromPriceId(priceId);

          // Renew credits monthly
          await prisma.workspace.update({
            where: { id: workspace.id },
            data: {
              stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
              credits: planDetails.credits, // Reset to plan credits
            },
          });

          await prisma.creditTransaction.create({
            data: {
              userId: workspace.ownerId,
              workspaceId: workspace.id,
              amount: planDetails.credits,
              type: "SUBSCRIPTION",
              description: `${planDetails.plan} plan renewal - Monthly credits`,
              metadata: {
                subscriptionId: subscription.id,
                priceId: priceId,
              },
            },
          });
        }

        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;

        await prisma.workspace.updateMany({
          where: {
            stripeSubscriptionId: subscription.id,
          },
          data: {
            plan: "FREE",
            credits: 10,
            stripeSubscriptionId: null,
            stripePriceId: null,
            stripeCurrentPeriodEnd: null,
          },
        });

        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook handler error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}

function getPlanFromPriceId(priceId: string) {
  const plans: Record<string, { plan: any; credits: number }> = {
    [process.env.STRIPE_PRICE_STARTER!]: {
      plan: "STARTER",
      credits: 100,
    },
    [process.env.STRIPE_PRICE_PRO!]: {
      plan: "PRO",
      credits: 500,
    },
    [process.env.STRIPE_PRICE_ENTERPRISE!]: {
      plan: "ENTERPRISE",
      credits: 2000,
    },
  };

  return plans[priceId] || { plan: "FREE", credits: 10 };
}