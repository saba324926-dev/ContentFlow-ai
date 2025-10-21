// src/app/api/analytics/content-performance/route.ts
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

    const baseFilter = {
      userId: session.user.id,
      ...(workspaceId && { workspaceId }),
    };

    const contentByType = await prisma.content.groupBy({
      by: ["type"],
      where: baseFilter,
      _count: { id: true },
    });

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const contentByDate = await prisma.content.groupBy({
      by: ["createdAt"],
      where: { ...baseFilter, createdAt: { gte: thirtyDaysAgo } },
      _count: { id: true },
      orderBy: { createdAt: "asc" },
    });

    // FIXED: Type annotation must be on same line
    const contentByHour = await prisma.$queryRaw<Array<{ hour: number; count: number }>>`
      SELECT 
        EXTRACT(HOUR FROM "createdAt")::int as hour,
        COUNT(*)::int as count
      FROM "Content"
      WHERE "userId" = ${session.user.id}
      ${workspaceId ? prisma.$queryRaw`AND "workspaceId" = ${workspaceId}` : prisma.$queryRaw``}
      GROUP BY hour
      ORDER BY hour
    `;

    const tokensStats = await prisma.content.aggregate({
      where: baseFilter,
      _sum: { tokensUsed: true },
      _avg: { tokensUsed: true },
    });

    const workspaceStats = await prisma.content.groupBy({
      by: ["workspaceId"],
      where: { userId: session.user.id },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 5,
    });

    return NextResponse.json({
      contentByType: contentByType.map((item: { type: string; _count: { id: number } }) => ({
        type: item.type,
        count: item._count.id,
      })),
      contentByDate: contentByDate.map((item: { createdAt: Date; _count: { id: number } }) => ({
        date: item.createdAt,
        count: item._count.id,
      })),
      contentByHour,
      tokensStats: {
        total: tokensStats._sum.tokensUsed || 0,
        average: Math.round(tokensStats._avg.tokensUsed || 0),
      },
      workspaceStats,
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}