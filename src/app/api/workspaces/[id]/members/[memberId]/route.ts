// src/app/api/workspaces/[id]/members/[memberId]/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// PATCH - Update member role
export async function PATCH(
  req: Request,
  { params }: { params: { id: string; memberId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if requester is admin or owner
    const requester = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId: params.id,
        userId: session.user.id,
        role: {
          in: ["OWNER", "ADMIN"],
        },
      },
    });

    if (!requester) {
      return NextResponse.json(
        { error: "Only workspace admins can update member roles" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { role } = body;

    // Cannot change owner role
    const targetMember = await prisma.workspaceMember.findUnique({
      where: { id: params.memberId },
    });

    if (targetMember?.role === "OWNER") {
      return NextResponse.json(
        { error: "Cannot change owner role" },
        { status: 400 }
      );
    }

    // Update role
    const updatedMember = await prisma.workspaceMember.update({
      where: { id: params.memberId },
      data: { role },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({ member: updatedMember });
  } catch (error) {
    console.error("Update member error:", error);
    return NextResponse.json(
      { error: "Failed to update member" },
      { status: 500 }
    );
  }
}

// DELETE - Remove member from workspace
export async function DELETE(
  req: Request,
  { params }: { params: { id: string; memberId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if requester is admin or owner
    const requester = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId: params.id,
        userId: session.user.id,
        role: {
          in: ["OWNER", "ADMIN"],
        },
      },
    });

    if (!requester) {
      return NextResponse.json(
        { error: "Only workspace admins can remove members" },
        { status: 403 }
      );
    }

    // Cannot remove owner
    const targetMember = await prisma.workspaceMember.findUnique({
      where: { id: params.memberId },
    });

    if (targetMember?.role === "OWNER") {
      return NextResponse.json(
        { error: "Cannot remove workspace owner" },
        { status: 400 }
      );
    }

    // Remove member
    await prisma.workspaceMember.delete({
      where: { id: params.memberId },
    });

    return NextResponse.json({ message: "Member removed successfully" });
  } catch (error) {
    console.error("Remove member error:", error);
    return NextResponse.json(
      { error: "Failed to remove member" },
      { status: 500 }
    );
  }
}
