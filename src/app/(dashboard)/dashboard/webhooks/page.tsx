// src/app/(dashboard)/dashboard/webhooks/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/dashboard/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Webhook,
  Plus,
  Trash2,
  Copy,
  Check,
  AlertCircle,
  Activity,
  PlayCircle,
  Eye,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";

interface WebhookEndpoint {
  id: string;
  url: string;
  events: string[];
  secret: string;
  active: boolean;
  createdAt: string;
  lastTriggeredAt?: string;
  _count?: {
    deliveries: number;
  };
}

interface WebhookDelivery {
  id: string;
  webhookId: string;
  event: string;
  status: string;
  statusCode?: number;
  payload: any;
  response?: string;
  createdAt: string;
}

export default function WebhooksPage() {
  const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([]);
  const [deliveries, setDeliveries] = useState<WebhookDelivery[]>([]);
  const [selectedWebhook, setSelectedWebhook] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deliveryDialogOpen, setDeliveryDialogOpen] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState<string | null>(null);
  
  const [newWebhook, setNewWebhook] = useState({
    url: "",
    events: [] as string[],
  });

  const availableEvents = [
    { value: "content.created", label: "Content Created" },
    { value: "content.updated", label: "Content Updated" },
    { value: "content.deleted", label: "Content Deleted" },
    { value: "workspace.member.added", label: "Member Added" },
    { value: "workspace.member.removed", label: "Member Removed" },
    { value: "subscription.created", label: "Subscription Created" },
    { value: "subscription.updated", label: "Subscription Updated" },
    { value: "subscription.cancelled", label: "Subscription Cancelled" },
  ];

  useEffect(() => {
    fetchWebhooks();
  }, []);

  useEffect(() => {
    if (selectedWebhook) {
      fetchDeliveries(selectedWebhook);
    }
  }, [selectedWebhook]);

  const fetchWebhooks = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/webhooks/manage");
      if (response.ok) {
        const data = await response.json();
        setWebhooks(data.webhooks || []);
      }
    } catch (error) {
      console.error("Failed to fetch webhooks:", error);
      toast.error("Failed to load webhooks");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDeliveries = async (webhookId: string) => {
    try {
      const response = await fetch(`/api/webhooks/manage?webhookId=${webhookId}&deliveries=true`);
      if (response.ok) {
        const data = await response.json();
        setDeliveries(data.deliveries || []);
      }
    } catch (error) {
      console.error("Failed to fetch deliveries:", error);
    }
  };

  const handleCreateWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newWebhook.url || newWebhook.events.length === 0) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsCreating(true);

    try {
      const response = await fetch("/api/webhooks/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newWebhook),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create webhook");
      }

      toast.success("Webhook created successfully!");
      setNewWebhook({ url: "", events: [] });
      setCreateDialogOpen(false);
      fetchWebhooks();
      
      // Show secret to user
      toast.success(
        <div>
          <p className="font-medium">Webhook Secret (save this!):</p>
          <code className="text-xs">{data.webhook.secret}</code>
        </div>,
        { duration: 10000 }
      );
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteWebhook = async (webhookId: string) => {
    if (!confirm("Are you sure you want to delete this webhook?")) return;

    try {
      const response = await fetch(`/api/webhooks/manage?id=${webhookId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete webhook");
      }

      toast.success("Webhook deleted successfully");
      fetchWebhooks();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleTestWebhook = async (webhookId: string) => {
    setIsTesting(true);
    try {
      const response = await fetch("/api/webhooks/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          webhookId,
          test: true,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Test failed");
      }

      toast.success("Test webhook sent successfully!");
      if (selectedWebhook === webhookId) {
        fetchDeliveries(webhookId);
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsTesting(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSecret(id);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedSecret(null), 2000);
  };

  const toggleEvent = (event: string) => {
    setNewWebhook((prev) => ({
      ...prev,
      events: prev.events.includes(event)
        ? prev.events.filter((e) => e !== event)
        : [...prev.events, event],
    }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "bg-green-100 text-green-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <>
      <Header
        title="Webhooks"
        description="Receive real-time notifications about events in your workspace"
      />

      <div className="p-8 space-y-6">
        {/* Info Alert */}
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Webhooks allow your applications to receive real-time notifications when events occur in your workspace.
            Configure endpoints and select which events to subscribe to.
          </AlertDescription>
        </Alert>

        {/* Webhooks List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Webhook Endpoints</CardTitle>
                <CardDescription>
                  Manage webhook endpoints for your workspace
                </CardDescription>
              </div>

              <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Endpoint
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create Webhook Endpoint</DialogTitle>
                    <DialogDescription>
                      Add a new webhook endpoint to receive event notifications
                    </DialogDescription>
                  </DialogHeader>

                  <form onSubmit={handleCreateWebhook}>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="url">Endpoint URL</Label>
                        <Input
                          id="url"
                          type="url"
                          placeholder="https://your-domain.com/webhooks"
                          value={newWebhook.url}
                          onChange={(e) =>
                            setNewWebhook({ ...newWebhook, url: e.target.value })
                          }
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          Must be a valid HTTPS URL that can receive POST requests
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label>Events to Subscribe</Label>
                        <div className="grid grid-cols-2 gap-2 p-4 border rounded-lg">
                          {availableEvents.map((event) => (
                            <label
                              key={event.value}
                              className="flex items-center space-x-2 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={newWebhook.events.includes(event.value)}
                                onChange={() => toggleEvent(event.value)}
                                className="rounded"
                              />
                              <span className="text-sm">{event.label}</span>
                            </label>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Select at least one event type
                        </p>
                      </div>
                    </div>

                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setCreateDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isCreating}>
                        {isCreating ? "Creating..." : "Create Endpoint"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading webhooks...</p>
              </div>
            ) : webhooks.length > 0 ? (
              <div className="space-y-4">
                {webhooks.map((webhook) => (
                  <div
                    key={webhook.id}
                    className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <Webhook className="h-4 w-4 text-muted-foreground" />
                          <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                            {webhook.url}
                          </code>
                          {webhook.active ? (
                            <Badge className="bg-green-100 text-green-800">Active</Badge>
                          ) : (
                            <Badge variant="outline">Inactive</Badge>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1 mb-2">
                          {webhook.events.map((event) => (
                            <Badge key={event} variant="outline" className="text-xs">
                              {event}
                            </Badge>
                          ))}
                        </div>

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Activity className="h-3 w-3" />
                            {webhook._count?.deliveries || 0} deliveries
                          </span>
                          <span>
                            Created {formatDistanceToNow(new Date(webhook.createdAt), { addSuffix: true })}
                          </span>
                          {webhook.lastTriggeredAt && (
                            <span>
                              Last triggered{" "}
                              {formatDistanceToNow(new Date(webhook.lastTriggeredAt), { addSuffix: true })}
                            </span>
                          )}
                        </div>

                        <div className="mt-2 flex items-center gap-2">
                          <code className="text-xs bg-gray-100 px-2 py-1 rounded flex-1">
                            Secret: {webhook.secret.substring(0, 20)}...
                          </code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(webhook.secret, webhook.id)}
                          >
                            {copiedSecret === webhook.id ? (
                              <Check className="h-4 w-4 text-green-600" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedWebhook(webhook.id);
                            setDeliveryDialogOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleTestWebhook(webhook.id)}
                          disabled={isTesting}
                        >
                          <PlayCircle className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteWebhook(webhook.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Webhook className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 font-medium mb-2">No webhooks yet</p>
                <p className="text-sm text-gray-500 mb-4">
                  Create your first webhook endpoint to start receiving events
                </p>
                <Button onClick={() => setCreateDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Endpoint
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Webhook Deliveries Dialog */}
        <Dialog open={deliveryDialogOpen} onOpenChange={setDeliveryDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Webhook Deliveries</DialogTitle>
              <DialogDescription>
                Recent delivery attempts for this webhook
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {deliveries.length > 0 ? (
                deliveries.map((delivery) => (
                  <div
                    key={delivery.id}
                    className="border rounded-lg p-4"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{delivery.event}</Badge>
                        <Badge className={getStatusColor(delivery.status)}>
                          {delivery.status}
                        </Badge>
                        {delivery.statusCode && (
                          <span className="text-xs text-muted-foreground">
                            HTTP {delivery.statusCode}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(delivery.createdAt), { addSuffix: true })}
                      </span>
                    </div>

                    <details className="mt-2">
                      <summary className="cursor-pointer text-sm font-medium">
                        View Payload
                      </summary>
                      <pre className="mt-2 p-2 bg-gray-50 rounded text-xs overflow-x-auto">
                        {JSON.stringify(delivery.payload, null, 2)}
                      </pre>
                    </details>

                    {delivery.response && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-sm font-medium">
                          View Response
                        </summary>
                        <pre className="mt-2 p-2 bg-gray-50 rounded text-xs overflow-x-auto">
                          {delivery.response}
                        </pre>
                      </details>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No deliveries yet</p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => selectedWebhook && fetchDeliveries(selectedWebhook)}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button onClick={() => setDeliveryDialogOpen(false)}>
                Close
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Documentation Card */}
        <Card>
          <CardHeader>
            <CardTitle>Webhook Documentation</CardTitle>
            <CardDescription>
              How to handle webhook events in your application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Verifying Webhook Signatures</h4>
              <p className="text-sm text-muted-foreground mb-2">
                Each webhook request includes a signature in the <code>X-Webhook-Signature</code> header.
                Verify this signature using your webhook secret:
              </p>
              <pre className="bg-gray-100 p-3 rounded text-xs overflow-x-auto">
{`const crypto = require('crypto');

function verifySignature(payload, signature, secret) {
  const hash = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');
  
  return hash === signature;
}`}
              </pre>
            </div>

            <div>
              <h4 className="font-medium mb-2">Example Payload</h4>
              <pre className="bg-gray-100 p-3 rounded text-xs overflow-x-auto">
{`{
  "event": "content.created",
  "timestamp": "2025-10-21T10:30:00Z",
  "data": {
    "id": "content_123",
    "title": "My New Content",
    "type": "BLOG_POST",
    "workspaceId": "workspace_456"
  }
}`}
              </pre>
            </div>

            <div>
              <h4 className="font-medium mb-2">Response Requirements</h4>
              <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                <li>Return a 200-299 status code to acknowledge receipt</li>
                <li>Respond within 5 seconds</li>
                <li>Failed deliveries will be retried up to 3 times</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}