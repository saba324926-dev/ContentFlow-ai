// app/(dashboard)/dashboard/analytics/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/dashboard/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { StatsCard } from "@/components/analytics/stats-card";
import { LineChartComponent } from "@/components/analytics/line-chart";
import { BarChartComponent } from "@/components/analytics/bar-chart";
import { PieChartComponent } from "@/components/analytics/pie-chart";
import { 
  TrendingUp, 
  FileText, 
  CreditCard, 
  Zap, 
  Calendar,
  Activity,
  Clock,
  Target,
  Download
} from "lucide-react";
import { formatNumber } from "@/lib/utils";
import toast from "react-hot-toast";

export default function AnalyticsPage() {
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState<string>("all");
  const [period, setPeriod] = useState<string>("30");
  const [isLoading, setIsLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);
  const [performance, setPerformance] = useState<any>(null);
  const [workspaceAnalytics, setWorkspaceAnalytics] = useState<any[]>([]);

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  useEffect(() => {
    fetchAnalytics();
    fetchPerformance();
  }, [selectedWorkspace, period]);

  useEffect(() => {
    fetchWorkspaceAnalytics();
  }, []);

  const fetchWorkspaces = async () => {
    try {
      const response = await fetch("/api/workspaces");
      const data = await response.json();
      setWorkspaces(data.workspaces || []);
    } catch (error) {
      toast.error("Failed to load workspaces");
    }
  };

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        period,
        ...(selectedWorkspace !== "all" && { workspaceId: selectedWorkspace }),
      });

      const response = await fetch(`/api/analytics/overview?${params}`);
      const data = await response.json();
      setAnalytics(data);
    } catch (error) {
      toast.error("Failed to load analytics");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPerformance = async () => {
    try {
      const params = new URLSearchParams({
        ...(selectedWorkspace !== "all" && { workspaceId: selectedWorkspace }),
      });

      const response = await fetch(`/api/analytics/content-performance?${params}`);
      const data = await response.json();
      setPerformance(data);
    } catch (error) {
      toast.error("Failed to load performance data");
    }
  };

  const fetchWorkspaceAnalytics = async () => {
    try {
      const response = await fetch("/api/analytics/workspaces");
      const data = await response.json();
      setWorkspaceAnalytics(data.workspaces || []);
    } catch (error) {
      toast.error("Failed to load workspace analytics");
    }
  };

  const handleExportData = async () => {
    try {
      const params = new URLSearchParams({
        format: "csv",
        ...(selectedWorkspace !== "all" && { workspaceId: selectedWorkspace }),
      });
      
      window.location.href = `/api/analytics/export?${params}`;
      toast.success("Exporting analytics data...");
    } catch (error) {
      toast.error("Failed to export data");
    }
  };

  return (
    <>
      <Header
        title="Analytics"
        description="Track your content generation and performance"
      />

      <div className="p-8">
        {/* Filters */}
        <div className="flex gap-4 mb-6 flex-wrap">
          <Select value={selectedWorkspace} onValueChange={setSelectedWorkspace}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select workspace" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Workspaces</SelectItem>
              {workspaces.map((workspace) => (
                <SelectItem key={workspace.id} value={workspace.id}>
                  {workspace.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" onClick={handleExportData}>
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="workspaces">Workspaces</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-gray-600">Loading analytics...</p>
              </div>
            ) : analytics?.overview ? (
              <>
                {/* Stats Cards */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  <StatsCard
                    title="Total Content"
                    value={formatNumber(analytics.overview.totalContent || 0)}
                    change={analytics.overview.growthRate}
                    icon={FileText}
                  />
                  <StatsCard
                    title="Credits Used"
                    value={formatNumber(analytics.overview.creditsUsed || 0)}
                    icon={CreditCard}
                    description={`${formatNumber(analytics.overview.tokensUsed || 0)} tokens`}
                  />
                  <StatsCard
                    title="Avg. Content/Day"
                    value={Math.round((analytics.overview.totalContent || 0) / parseInt(period))}
                    icon={Calendar}
                  />
                  <StatsCard
                    title="Efficiency"
                    value={`${Math.round((analytics.overview.tokensUsed || 0) / (analytics.overview.totalContent || 1))} tokens`}
                    icon={Zap}
                    description="Average per content"
                  />
                </div>

                {/* Charts */}
                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Content Generation Over Time</CardTitle>
                      <CardDescription>
                        Daily content generation trend
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {analytics.contentOverTime && analytics.contentOverTime.length > 0 ? (
                        <LineChartComponent
                          data={analytics.contentOverTime}
                          xKey="date"
                          yKey="count"
                          color="#3b82f6"
                        />
                      ) : (
                        <p className="text-center text-gray-500 py-8">No data available</p>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Content by Type</CardTitle>
                      <CardDescription>
                        Distribution of content types
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {analytics.contentByType && analytics.contentByType.length > 0 ? (
                        <BarChartComponent
                          data={analytics.contentByType}
                          xKey="type"
                          yKey="count"
                          color="#10b981"
                        />
                      ) : (
                        <p className="text-center text-gray-500 py-8">No data available</p>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Top Content */}
                <Card>
                  <CardHeader>
                    <CardTitle>Top Performing Content</CardTitle>
                    <CardDescription>
                      Most resource-intensive content pieces
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {analytics.topContent && analytics.topContent.length > 0 ? (
                      <div className="space-y-4">
                        {analytics.topContent.map((content: any, index: number) => (
                          <div
                            key={content.id}
                            className="flex items-center justify-between border-b pb-3 last:border-0"
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-2xl font-bold text-gray-400">
                                #{index + 1}
                              </span>
                              <div>
                                <h4 className="font-medium">{content.title}</h4>
                                <p className="text-sm text-gray-600">
                                  {content.type?.replace(/_/g, " ") || "Unknown"}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">
                                {formatNumber(content.tokensUsed || 0)} tokens
                              </p>
                              <p className="text-sm text-gray-600">
                                {content.creditsUsed || 0} credits
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-gray-500 py-8">No content data available</p>
                    )}
                  </CardContent>
                </Card>

                {/* Recent Transactions */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Credit Transactions</CardTitle>
                    <CardDescription>
                      Latest credit usage and purchases
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {analytics.creditTransactions && analytics.creditTransactions.length > 0 ? (
                      <div className="space-y-3">
                        {analytics.creditTransactions.map((transaction: any) => (
                          <div
                            key={transaction.id}
                            className="flex items-center justify-between border-b pb-3 last:border-0"
                          >
                            <div>
                              <p className="font-medium">{transaction.description}</p>
                              <p className="text-xs text-gray-600">
                                {new Date(transaction.createdAt).toLocaleString()}
                              </p>
                            </div>
                            <span
                              className={`font-bold ${
                                transaction.amount > 0 ? "text-green-600" : "text-red-600"
                              }`}
                            >
                              {transaction.amount > 0 ? "+" : ""}
                              {transaction.amount}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-gray-500 py-8">No transactions available</p>
                    )}
                  </CardContent>
                </Card>
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600">No analytics data available</p>
              </div>
            )}
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-6">
            {performance ? (
              <>
                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Average Tokens by Content Type</CardTitle>
                      <CardDescription>
                        Token consumption by content category
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {performance.avgTokensByType && performance.avgTokensByType.length > 0 ? (
                        <BarChartComponent
                          data={performance.avgTokensByType}
                          xKey="type"
                          yKey="avgTokens"
                          color="#8b5cf6"
                        />
                      ) : (
                        <p className="text-center text-gray-500 py-8">No data available</p>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Content Generation Status</CardTitle>
                      <CardDescription>
                        Success rate and status distribution
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {performance.statusDistribution && performance.statusDistribution.length > 0 ? (
                        <PieChartComponent
                          data={performance.statusDistribution}
                          dataKey="count"
                          nameKey="status"
                        />
                      ) : (
                        <p className="text-center text-gray-500 py-8">No data available</p>
                      )}
                    </CardContent>
                  </Card>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Activity by Hour</CardTitle>
                      <CardDescription>
                        When you generate content most
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {performance.contentByHour && performance.contentByHour.length > 0 ? (
                        <BarChartComponent
                          data={performance.contentByHour}
                          xKey="hour"
                          yKey="count"
                          color="#f59e0b"
                        />
                      ) : (
                        <p className="text-center text-gray-500 py-8">No data available</p>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Average Content Length</CardTitle>
                      <CardDescription>
                        Character count by content type
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {performance.avgLengthByType && performance.avgLengthByType.length > 0 ? (
                        <BarChartComponent
                          data={performance.avgLengthByType}
                          xKey="type"
                          yKey="avgLength"
                          color="#ec4899"
                        />
                      ) : (
                        <p className="text-center text-gray-500 py-8">No data available</p>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Performance Insights */}
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Insights</CardTitle>
                    <CardDescription>
                      AI-generated recommendations for optimization
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
                      <Target className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-blue-900">Optimization Tip</h4>
                        <p className="text-sm text-blue-800">
                          Your most efficient content type is Blog Posts with an average of{" "}
                          {performance.avgTokensByType?.find((t: any) => t.type === "BLOG_POST")?.avgTokens || 0} tokens.
                          Consider using similar prompts for other content types.
                        </p>
                      </div>
                    </div>

                    {performance.contentByHour && performance.contentByHour.length > 0 && (
                      <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                        <Activity className="h-5 w-5 text-green-600 mt-0.5" />
                        <div>
                          <h4 className="font-medium text-green-900">Peak Performance</h4>
                          <p className="text-sm text-green-800">
                            You're most productive between{" "}
                            {performance.contentByHour.reduce((max: any, curr: any) => 
                              curr.count > max.count ? curr : max, { hour: 0, count: 0 }
                            ).hour}:00 - {performance.contentByHour.reduce((max: any, curr: any) => 
                              curr.count > max.count ? curr : max, { hour: 0, count: 0 }
                            ).hour + 1}:00. 
                            Schedule important content generation during this time.
                          </p>
                        </div>
                      </div>
                    )}

                    {performance.statusDistribution && performance.statusDistribution.length > 0 && (
                      <div className="flex items-start gap-3 p-4 bg-purple-50 rounded-lg">
                        <Clock className="h-5 w-5 text-purple-600 mt-0.5" />
                        <div>
                          <h4 className="font-medium text-purple-900">Success Rate</h4>
                          <p className="text-sm text-purple-800">
                            Your content generation success rate is{" "}
                            {Math.round(
                              ((performance.statusDistribution.find((s: any) => s.status === "COMPLETED")?.count || 0) /
                              performance.statusDistribution.reduce((sum: number, s: any) => sum + s.count, 0)) * 100
                            )}%. Keep up the excellent work!
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600">Loading performance data...</p>
              </div>
            )}
          </TabsContent>

          {/* Workspaces Tab */}
          <TabsContent value="workspaces" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Workspace Comparison</CardTitle>
                <CardDescription>
                  Compare performance across all workspaces
                </CardDescription>
              </CardHeader>
              <CardContent>
                {workspaceAnalytics.length > 0 ? (
                  <div className="space-y-4">
                    {workspaceAnalytics.map((workspace) => (
                      <div
                        key={workspace.id}
                        className="flex items-center justify-between border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex-1">
                          <h3 className="font-medium">{workspace.name}</h3>
                          <div className="flex items-center gap-6 mt-2 text-sm text-gray-600">
                            <span>
                              <strong>{formatNumber(workspace.totalContent || 0)}</strong> content
                            </span>
                            <span>
                              <strong>{formatNumber(workspace.creditsUsed || 0)}</strong> credits used
                            </span>
                            <span>
                              <strong>{workspace.totalMembers || 0}</strong> members
                            </span>
                            <span>
                              <strong>{workspace.recentContent || 0}</strong> last 7 days
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-primary">{workspace.plan || "Free"}</p>
                          <p className="text-sm text-gray-600">
                            {formatNumber(workspace.credits || 0)} credits left
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-gray-500 py-8">No workspace data available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}