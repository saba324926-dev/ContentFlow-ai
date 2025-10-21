// src/app/api/analytics/overview/route.ts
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

    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");
    const timeRange = searchParams.get("range") || "30";

    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(timeRange));

    const baseFilter = {
      userId: session.user.id,
      ...(workspaceId && { workspaceId }),
      createdAt: { gte: daysAgo },
    };

    const totalContent = await prisma.content.count({
      where: { userId: session.user.id, ...(workspaceId && { workspaceId }) },
    });

    const contentInRange = await prisma.content.count({ where: baseFilter });

    const tokensUsed = await prisma.content.aggregate({
      where: baseFilter,
      _sum: { tokensUsed: true },
    });

    const creditsSpent = tokensUsed._sum.tokensUsed || 0;

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    // FIXED: Type annotation must be on same line
    const contentOverTime = await prisma.$queryRaw<Array<{ date: string; count: number }>>`
      SELECT 
        DATE("createdAt") as date,
        COUNT(*)::int as count
      FROM "Content"
      WHERE "userId" = ${session.user.id}
        AND "createdAt" >= ${daysAgo}
        ${workspaceId ? prisma.$queryRaw`AND "workspaceId" = ${workspaceId}` : prisma.$queryRaw``}
      GROUP BY DATE("createdAt")
      ORDER BY date ASC
    `;

    const contentByType = await prisma.content.groupBy({
      by: ["type"],
      where: baseFilter,
      _count: { id: true },
    });

    const topWorkspaces = await prisma.content.groupBy({
      by: ["workspaceId"],
      where: {
        userId: session.user.id,
        createdAt: { gte: daysAgo },
      },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 5,
    });

    const workspaceIds = topWorkspaces.map((w: { workspaceId: string }) => w.workspaceId);
    
    const workspaces = await prisma.workspace.findMany({
      where: { id: { in: workspaceIds } },
      select: { id: true, name: true },
    });

    const topWorkspacesWithNames = topWorkspaces.map((w: { workspaceId: string; _count: { id: number } }) => ({
      workspace: workspaces.find((ws: { id: string; name: string }) => ws.id === w.workspaceId),
      count: w._count.id,
    }));

    const previousPeriodStart = new Date(daysAgo);
    previousPeriodStart.setDate(previousPeriodStart.getDate() - parseInt(timeRange));

    const previousPeriodContent = await prisma.content.count({
      where: {
        userId: session.user.id,
        ...(workspaceId && { workspaceId }),
        createdAt: { gte: previousPeriodStart, lt: daysAgo },
      },
    });

    const growthRate = previousPeriodContent > 0
      ? ((contentInRange - previousPeriodContent) / previousPeriodContent) * 100
      : 0;

    return NextResponse.json({
      overview: {
        totalContent,
        contentInRange,
        creditsSpent,
        currentCredits: user?.credits || 0,
        growthRate: Math.round(growthRate * 10) / 10,
      },
      contentOverTime,
      contentByType: contentByType.map((item: { type: string; _count: { id: number } }) => ({
        type: item.type,
        count: item._count.id,
      })),
      topWorkspaces: topWorkspacesWithNames,
    });
  } catch (error) {
    console.error("Analytics overview error:", error);
    return NextResponse.json({ error: "Failed to fetch analytics overview" }, { status: 500 });
  }
}