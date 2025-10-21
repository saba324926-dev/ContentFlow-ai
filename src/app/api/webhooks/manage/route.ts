// src/app/api/webhooks/manage/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

// GET - Fetch webhooks or deliveries
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const webhookId = searchParams.get("webhookId");
    const getDeliveries = searchParams.get("deliveries") === "true";

    // Get user's workspace
    const workspace = await prisma.workspaceMember.findFirst({
      where: { userId: session.user.id },
      include: { workspace: true },
    });

    if (!workspace) {
      return NextResponse.json({ error: "No workspace found" }, { status: 404 });
    }

    if (getDeliveries && webhookId) {
      // Fetch webhook deliveries
      const deliveries = await prisma.webhookDelivery.findMany({
        where: { webhookId },
        orderBy: { createdAt: "desc" },
        take: 50,
      });

      return NextResponse.json({ deliveries });
    }

    // Fetch all webhooks
    const webhooks = await prisma.webhook.findMany({
      where: { workspaceId: workspace.workspace.id },
      include: {
        _count: {
          select: { deliveries: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ webhooks });
  } catch (error) {
    console.error("Error fetching webhooks:", error);
    return NextResponse.json(
      { error: "Failed to fetch webhooks" },
      { status: 500 }
    );
  }
}

// POST - Create webhook or send test
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { url, events, webhookId, test } = body;

    // Get user's workspace
    const workspace = await prisma.workspaceMember.findFirst({
      where: { userId: session.user.id },
      include: { workspace: true },
    });

    if (!workspace) {
      return NextResponse.json({ error: "No workspace found" }, { status: 404 });
    }

    // Handle test webhook
    if (test && webhookId) {
      const webhook = await prisma.webhook.findUnique({
        where: { id: webhookId },
      });

      if (!webhook) {
        return NextResponse.json({ error: "Webhook not found" }, { status: 404 });
      }

      // Send test event
      const testPayload = {
        event: "test.event",
        timestamp: new Date().toISOString(),
        data: {
          message: "This is a test webhook event",
          workspaceId: workspace.workspace.id,
        },
      };

      try {
        const response = await sendWebhook(webhook.url, testPayload, webhook.secret);
        
        // Log delivery
        await prisma.webhookDelivery.create({
          data: {
            webhookId: webhook.id,
            event: "test.event",
            status: response.ok ? "success" : "failed",
            statusCode: response.status,
            payload: testPayload,
            response: await response.text(),
          },
        });

        return NextResponse.json({ 
          message: "Test webhook sent",
          status: response.status,
        });
      } catch (error: any) {
        return NextResponse.json(
          { error: "Failed to send test webhook", details: error.message },
          { status: 500 }
        );
      }
    }

    // Create new webhook
    if (!url || !events || events.length === 0) {
      return NextResponse.json(
        { error: "URL and events are required" },
        { status: 400 }
      );
    }

    // Validate URL
    try {
      new URL(url);
      if (!url.startsWith("https://")) {
        return NextResponse.json(
          { error: "Webhook URL must use HTTPS" },
          { status: 400 }
        );
      }
    } catch {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
    }

    // Generate secret
    const secret = `whsec_${crypto.randomBytes(32).toString("hex")}`;

    const webhook = await prisma.webhook.create({
      data: {
        workspaceId: workspace.workspace.id,
        url,
        events,
        secret,
        active: true,
      },
    });

    return NextResponse.json({
      message: "Webhook created successfully",
      webhook,
    });
  } catch (error) {
    console.error("Error creating webhook:", error);
    return NextResponse.json(
      { error: "Failed to create webhook" },
      { status: 500 }
    );
  }
}

// DELETE - Delete webhook
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const webhookId = searchParams.get("id");

    if (!webhookId) {
      return NextResponse.json(
        { error: "Webhook ID required" },
        { status: 400 }
      );
    }

    // Verify ownership
    const webhook = await prisma.webhook.findUnique({
      where: { id: webhookId },
      include: {
        workspace: {
          include: {
            members: {
              where: { userId: session.user.id },
            },
          },
        },
      },
    });

    if (!webhook || webhook.workspace.members.length === 0) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    await prisma.webhook.delete({
      where: { id: webhookId },
    });

    return NextResponse.json({ message: "Webhook deleted successfully" });
  } catch (error) {
    console.error("Error deleting webhook:", error);
    return NextResponse.json(
      { error: "Failed to delete webhook" },
      { status: 500 }
    );
  }
}

// Helper function to send webhook
async function sendWebhook(url: string, payload: any, secret: string) {
  const signature = crypto
    .createHmac("sha256", secret)
    .update(JSON.stringify(payload))
    .digest("hex");

  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Webhook-Signature": signature,
      "User-Agent": "ContentFlow-Webhooks/1.0",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(5000), // 5 second timeout
  });
}