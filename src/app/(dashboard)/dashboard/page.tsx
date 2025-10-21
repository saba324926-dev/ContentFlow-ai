// src/app/(dashboard)/dashboard/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/dashboard/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, FileText, CreditCard, TrendingUp } from "lucide-react";
import { formatNumber } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  // Redirect if not authenticated
  if (!session?.user?.id) {
    redirect("/login");
  }

  // Get user's workspaces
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
        },
      },
    },
  });

  // Get total content count
  const totalContents = await prisma.content.count({
    where: {
      userId: session.user.id,
    },
  });

  // Get recent contents
  const recentContents = await prisma.content.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 5,
    include: {
      workspace: {
        select: {
          name: true,
        },
      },
    },
  });

  // Calculate total credits - FIXED with explicit types
  const totalCredits = workspaces.reduce(
    (acc: number, ws: { credits: number }) => acc + ws.credits, 
    0
  );

  // Get credit transactions count
  const creditTransactions = await prisma.creditTransaction.count({
    where: {
      userId: session.user.id,
    },
  });

  return (
    <>
      <Header
        title="Dashboard"
        description="Welcome back to ContentFlow AI"
      />

      <div className="p-8">
        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Total Credits
              </CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatNumber(totalCredits)}</div>
              <p className="text-xs text-muted-foreground">
                Across all workspaces
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Content Generated
              </CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatNumber(totalContents)}</div>
              <p className="text-xs text-muted-foreground">
                Total pieces created
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Workspaces
              </CardTitle>
              <Sparkles className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{workspaces.length}</div>
              <p className="text-xs text-muted-foreground">
                Active workspaces
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Transactions
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatNumber(creditTransactions)}</div>
              <p className="text-xs text-muted-foreground">
                Credit activities
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Recent Content - FIXED with explicit types */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Content</CardTitle>
              <CardDescription>
                Your latest generated content
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentContents.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-sm text-gray-600 mb-4">
                      No content generated yet
                    </p>
                    <Link href="/dashboard/generate">
                      <Button>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Generate Content
                      </Button>
                    </Link>
                  </div>
                ) : (
                  recentContents.map((content: {
                    id: string;
                    title: string;
                    type: string;
                    createdAt: Date;
                    workspace: { name: string };
                  }) => (
                    <div
                      key={content.id}
                      className="flex items-center justify-between border-b pb-3 last:border-0"
                    >
                      <div className="flex-1">
                        <Link
                          href={`/dashboard/history/${content.id}`}
                          className="font-medium hover:text-primary"
                        >
                          {content.title}
                        </Link>
                        <p className="text-xs text-gray-600">
                          {content.workspace.name} • {content.type.replace(/_/g, " ")}
                        </p>
                      </div>
                      <div className="text-xs text-gray-600">
                        {new Date(content.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Workspaces - FIXED with explicit types */}
          <Card>
            <CardHeader>
              <CardTitle>Workspaces</CardTitle>
              <CardDescription>
                Your active workspaces
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {workspaces.map((workspace: {
                  id: string;
                  name: string;
                  credits: number;
                  plan: string;
                  _count: { contents: number };
                }) => (
                  <div
                    key={workspace.id}
                    className="flex items-center justify-between border-b pb-3 last:border-0"
                  >
                    <div className="flex-1">
                      <Link
                        href={`/dashboard/workspaces/${workspace.id}`}
                        className="font-medium hover:text-primary"
                      >
                        {workspace.name}
                      </Link>
                      <p className="text-xs text-gray-600">
                        {workspace._count.contents} contents • {workspace.credits} credits
                      </p>
                    </div>
                    <div className="text-xs font-medium text-primary">
                      {workspace.plan}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}