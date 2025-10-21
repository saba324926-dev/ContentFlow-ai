// app/api/analytics/workspaces/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all workspaces with analytics
    const workspaces = await prisma.workspace.findMany({
      where: {
        members: {
          some: {
            userId: session.user.id,
          },
        },
      },
      include: {
        _count: {
          select: {
            contents: true,
            members: true,
          },
        },
      },
    });

    // Get content count for each workspace
    const workspaceAnalytics = await Promise.all(
      workspaces.map(async (workspace) => {
        const creditsUsed = await prisma.content.aggregate({
          where: {
            workspaceId: workspace.id,
          },
          _sum: {
            creditsUsed: true,
          },
        });

        const recentContent = await prisma.content.count({
          where: {
            workspaceId: workspace.id,
            createdAt: {
              gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
            },
          },
        });

        return {
          id: workspace.id,
          name: workspace.name,
          plan: workspace.plan,
          credits: workspace.credits,
          totalContent: workspace._count.contents,
          totalMembers: workspace._count.members,
          creditsUsed: creditsUsed._sum.creditsUsed || 0,
          recentContent,
        };
      })
    );

    return NextResponse.json({ workspaces: workspaceAnalytics });
  } catch (error) {
    console.error("Workspace analytics error:", error);
    return NextResponse.json(
      { error: "Failed to fetch workspace analytics" },
      { status: 500 }
    );
  }
}