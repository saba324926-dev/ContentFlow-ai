// src/app/api/workspaces/[id]/members/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Define the params type for Next.js 14+
type RouteContext = {
  params: Promise<{ id: string }> | { id: string };
};

// GET - Fetch all members of a workspace
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Await params if it's a promise (Next.js 15)
    const params = 'then' in context.params ? await context.params : context.params;
    const workspaceId = params.id;

    console.log("GET members for workspace:", workspaceId);

    // Check if user has access to this workspace
    const membership = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId: workspaceId,
        userId: session.user.id,
      },
    });

    if (!membership) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // Fetch all members
    const members = await prisma.workspaceMember.findMany({
      where: { workspaceId: workspaceId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
      orderBy: [
        { role: "asc" }, // OWNER first
        { createdAt: "asc" },
      ],
    });

    console.log("Found members:", members.length);

    return NextResponse.json({ members }, { status: 200 });
  } catch (error) {
    console.error("Error fetching members:", error);
    return NextResponse.json(
      { error: "Failed to fetch members" },
      { status: 500 }
    );
  }
}

// POST - Invite a member to workspace
export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Await params if it's a promise (Next.js 15)
    const params = 'then' in context.params ? await context.params : context.params;
    const workspaceId = params.id;

    console.log("POST invite member to workspace:", workspaceId);

    const body = await request.json();
    const { email, role = "MEMBER" } = body;

    console.log("Invite data:", { email, role });

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Check if user has admin access
    const membership = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId: workspaceId,
        userId: session.user.id,
        role: { in: ["OWNER", "ADMIN"] },
      },
    });

    if (!membership) {
      console.log("User not admin");
      return NextResponse.json(
        { error: "Only admins can invite members" },
        { status: 403 }
      );
    }

    // Find user by email (case-insensitive)
    const invitedUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!invitedUser) {
      console.log("User not found:", email);
      return NextResponse.json(
        { error: "User not found. They need to sign up first." },
        { status: 404 }
      );
    }

    console.log("Found user:", invitedUser.id);

    // Check if already a member
    const existingMember = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: workspaceId,
          userId: invitedUser.id,
        },
      },
    });

    if (existingMember) {
      console.log("User already a member");
      return NextResponse.json(
        { error: "User is already a member of this workspace" },
        { status: 400 }
      );
    }

    // Add member
    const newMember = await prisma.workspaceMember.create({
      data: {
        workspaceId: workspaceId,
        userId: invitedUser.id,
        role: role,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });

    console.log("Member added successfully:", newMember.id);

    return NextResponse.json(
      {
        message: "Member added successfully",
        member: newMember,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error inviting member:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to invite member" },
      { status: 500 }
    );
  }
}