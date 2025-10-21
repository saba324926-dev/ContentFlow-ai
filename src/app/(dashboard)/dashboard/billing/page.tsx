// app/(dashboard)/dashboard/billing/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/dashboard/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Check, CreditCard, Loader2, Download } from "lucide-react";
import { formatNumber } from "@/lib/utils";
import toast from "react-hot-toast";

const plans = [
  {
    name: "Starter",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_STARTER,
    price: 29,
    credits: 100,
    features: [
      "100 credits/month",
      "All content types",
      "3 workspaces",
      "Email support",
      "API access",
    ],
  },
  {
    name: "Pro",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO,
    price: 99,
    credits: 500,
    features: [
      "500 credits/month",
      "All content types",
      "Unlimited workspaces",
      "Priority support",
      "API access",
      "Custom AI models",
      "Team collaboration",
    ],
    popular: true,
  },
  {
    name: "Enterprise",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ENTERPRISE,
    price: 299,
    credits: 2000,
    features: [
      "2000 credits/month",
      "All content types",
      "Unlimited workspaces",
      "24/7 priority support",
      "API access",
      "Custom AI models",
      "Team collaboration",
      "Advanced analytics",
      "SSO authentication",
    ],
  },
];

export default function BillingPage() {
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState<string>("all");
  const [currentWorkspace, setCurrentWorkspace] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<any[]>([]);

  useEffect(() => {
    fetchWorkspaces();
    fetchInvoices();
  }, []);

  useEffect(() => {
    if (selectedWorkspace !== "all") {
      const workspace = workspaces.find((w) => w.id === selectedWorkspace);
      setCurrentWorkspace(workspace);
    }
  }, [selectedWorkspace, workspaces]);

  const fetchWorkspaces = async () => {
    try {
      const response = await fetch("/api/workspaces");
      const data = await response.json();
      setWorkspaces(data.workspaces || []);
      if (data.workspaces?.length > 0) {
        setSelectedWorkspace(data.workspaces[0].id);
        setCurrentWorkspace(data.workspaces[0]);
      }
    } catch (error) {
      toast.error("Failed to load workspaces");
    }
  };

  const fetchInvoices = async () => {
    try {
      const response = await fetch("/api/billing/invoices");
      if (response.ok) {
        const data = await response.json();
        setInvoices(data.invoices || []);
      }
    } catch (error) {
      console.error("Failed to fetch invoices");
    }
  };

  const handleSubscribe = async (priceId: string) => {
    if (!currentWorkspace) {
      toast.error("Please select a workspace");
      return;
    }

    setLoadingPlan(priceId);

    try {
      const response = await fetch("/api/billing/create-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          priceId,
          workspaceId: currentWorkspace.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create checkout session");
      }

      window.location.href = data.url;
    } catch (error: any) {
      toast.error(error.message);
      setLoadingPlan(null);
    }
  };

  const handleManageBilling = async () => {
    if (!currentWorkspace) {
      toast.error("Please select a workspace");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/billing/portal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          workspaceId: currentWorkspace.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create portal session");
      }

      window.location.href = data.url;
    } catch (error: any) {
      toast.error(error.message);
      setIsLoading(false);
    }
  };

  const handleDownloadInvoice = async (invoiceId: string) => {
    try {
      const response = await fetch(`/api/billing/invoices/${invoiceId}/download`);
      if (!response.ok) throw new Error("Failed to download invoice");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${invoiceId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success("Invoice downloaded");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const getPlanName = (plan: string) => {
    const planMap: any = {
      FREE: "Free",
      STARTER: "Starter",
      PRO: "Pro",
      ENTERPRISE: "Enterprise",
    };
    return planMap[plan] || plan;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <>
      <Header
        title="Billing & Subscription"
        description="Manage your subscription and billing information"
      />

      <div className="p-8">
        {/* Workspace Selector */}
        <div className="mb-6">
          <Label className="mb-2 block">Select Workspace</Label>
          <Select value={selectedWorkspace} onValueChange={setSelectedWorkspace}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select workspace" />
            </SelectTrigger>
            <SelectContent>
              {workspaces.map((workspace) => (
                <SelectItem key={workspace.id} value={workspace.id}>
                  {workspace.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Current Subscription */}
        {currentWorkspace && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Current Subscription</CardTitle>
              <CardDescription>{currentWorkspace.name}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Plan</p>
                  <p className="text-2xl font-bold">
                    {getPlanName(currentWorkspace.plan)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Credits Remaining</p>
                  <p className="text-2xl font-bold">
                    {formatNumber(currentWorkspace.credits)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Next Billing Date</p>
                  <p className="text-lg font-medium">
                    {currentWorkspace.stripeCurrentPeriodEnd
                      ? formatDate(currentWorkspace.stripeCurrentPeriodEnd)
                      : "N/A"}
                  </p>
                </div>
              </div>

              {currentWorkspace.stripeSubscriptionId && (
                <div className="mt-6">
                  <Button onClick={handleManageBilling} disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      <>
                        <CreditCard className="mr-2 h-4 w-4" />
                        Manage Billing
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Pricing Plans */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">Upgrade Your Plan</h2>
          <p className="text-gray-600">
            Choose the perfect plan for your content generation needs
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={plan.popular ? "border-primary shadow-lg" : ""}
            >
              {plan.popular && (
                <div className="bg-primary text-primary-foreground text-center py-1 text-sm font-medium rounded-t-lg">
                  Most Popular
                </div>
              )}
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>
                  <span className="text-4xl font-bold text-foreground">
                    ${plan.price}
                  </span>
                  <span className="text-gray-600">/month</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <Check className="h-5 w-5 text-primary mr-2 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  className="w-full"
                  variant={plan.popular ? "default" : "outline"}
                  onClick={() => handleSubscribe(plan.priceId!)}
                  disabled={
                    loadingPlan !== null ||
                    currentWorkspace?.plan === plan.name.toUpperCase()
                  }
                >
                  {loadingPlan === plan.priceId ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : currentWorkspace?.plan === plan.name.toUpperCase() ? (
                    "Current Plan"
                  ) : (
                    "Upgrade"
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Invoice History */}
        <Card>
          <CardHeader>
            <CardTitle>Invoice History</CardTitle>
            <CardDescription>
              View and download your past invoices
            </CardDescription>
          </CardHeader>
          <CardContent>
            {invoices.length > 0 ? (
              <div className="space-y-3">
                {invoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="flex items-center justify-between border-b pb-3 last:border-0"
                  >
                    <div>
                      <p className="font-medium">
                        {formatDate(invoice.created)}
                      </p>
                      <p className="text-sm text-gray-600">
                        Invoice #{invoice.number}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold">
                        ${(invoice.amount / 100).toFixed(2)}
                      </span>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded ${
                          invoice.status === "paid"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {invoice.status}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownloadInvoice(invoice.id)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No invoices yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <label className={`text-sm font-medium ${className}`}>{children}</label>;
}