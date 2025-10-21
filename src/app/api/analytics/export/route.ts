// app/api/analytics/export/route.ts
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
    const format = searchParams.get("format") || "csv";

    const whereClause: any = {
      userId: session.user.id,
    };

    if (workspaceId) {
      whereClause.workspaceId = workspaceId;
    }

    // Get all content
    const contents = await prisma.content.findMany({
      where: whereClause,
      include: {
        workspace: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (format === "csv") {
      // Generate CSV
      const headers = [
        "ID",
        "Title",
        "Type",
        "Workspace",
        "Tokens Used",
        "Credits Used",
        "Status",
        "Created At",
      ];

      const rows = contents.map((content) => [
        content.id,
        content.title,
        content.type,
        content.workspace.name,
        content.tokensUsed,
        content.creditsUsed,
        content.status,
        content.createdAt.toISOString(),
      ]);

      const csv = [
        headers.join(","),
        ...rows.map((row) => row.join(",")),
      ].join("\n");

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="contentflow-analytics-${new Date().toISOString()}.csv"`,
        },
      });
    } else {
      // JSON format
      return NextResponse.json(contents);
    }
  } catch (error) {
    console.error("Export analytics error:", error);
    return NextResponse.json(
      { error: "Failed to export analytics" },
      { status: 500 }
    );
  }
}