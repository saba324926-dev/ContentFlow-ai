// app/(dashboard)/dashboard/api-keys/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/dashboard/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Key, Copy, Trash2, Plus, Eye, EyeOff, Code } from "lucide-react";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

export default function ApiKeysPage() {
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [newApiKey, setNewApiKey] = useState<any>(null);
  const [showNewKey, setShowNewKey] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    workspaceId: "",
    expiresAt: "",
  });

  useEffect(() => {
    fetchWorkspaces();
    fetchApiKeys();
  }, []);

  const fetchWorkspaces = async () => {
    try {
      const response = await fetch("/api/workspaces");
      const data = await response.json();
      setWorkspaces(data.workspaces || []);
      if (data.workspaces?.length > 0) {
        setFormData((prev) => ({ ...prev, workspaceId: data.workspaces[0].id }));
      }
    } catch (error) {
      toast.error("Failed to load workspaces");
    }
  };

  const fetchApiKeys = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/api-keys");
      const data = await response.json();
      setApiKeys(data.apiKeys || []);
    } catch (error) {
      toast.error("Failed to load API keys");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);

    try {
      const response = await fetch("/api/api-keys", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to create API key");
      }

      const data = await response.json();
      setNewApiKey(data.apiKey);
      setShowNewKey(true);
      toast.success("API key created successfully!");
      
      setFormData({
        name: "",
        workspaceId: workspaces[0]?.id || "",
        expiresAt: "",
      });
      
      fetchApiKeys();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteApiKey = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const response = await fetch(`/api/api-keys/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete API key");
      }

      toast.success("API key deleted successfully");
      fetchApiKeys();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    toast.success("API key copied to clipboard!");
  };

  const closeNewKeyDialog = () => {
    setShowNewKey(false);
    setNewApiKey(null);
    setIsDialogOpen(false);
  };

  return (
    <>
      <Header
        title="API Keys"
        description="Manage your API keys for programmatic access"
      />

      <div className="p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold">Your API Keys</h2>
            <p className="text-gray-600">
              {apiKeys.length} API key{apiKeys.length !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsDocsOpen(true)}>
              <Code className="mr-2 h-4 w-4" />
              API Documentation
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Create API Key
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New API Key</DialogTitle>
                  <DialogDescription>
                    Generate a new API key for programmatic access
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleCreateApiKey}>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Key Name</Label>
                      <Input
                        id="name"
                        placeholder="Production API Key"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        required
                        disabled={isCreating}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="workspace">Workspace</Label>
                      <Select
                        value={formData.workspaceId}
                        onValueChange={(value) =>
                          setFormData({ ...formData, workspaceId: value })
                        }
                      >
                        <SelectTrigger>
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

                    <div className="space-y-2">
                      <Label htmlFor="expiresAt">Expiration Date (Optional)</Label>
                      <Input
                        id="expiresAt"
                        type="date"
                        value={formData.expiresAt}
                        onChange={(e) =>
                          setFormData({ ...formData, expiresAt: e.target.value })
                        }
                        disabled={isCreating}
                      />
                    </div>
                  </div>

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsDialogOpen(false)}
                      disabled={isCreating}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isCreating}>
                      {isCreating ? "Creating..." : "Create API Key"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* API Keys List */}
        <Card>
          <CardHeader>
            <CardTitle>Active API Keys</CardTitle>
            <CardDescription>
              Manage your API keys and monitor their usage
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-gray-600">Loading API keys...</p>
              </div>
            ) : apiKeys.length === 0 ? (
              <div className="text-center py-12">
                <Key className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-600 mb-4">No API keys created yet</p>
                <p className="text-sm text-gray-500">
                  Create an API key to access ContentFlow AI programmatically
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {apiKeys.map((apiKey) => (
                  <div
                    key={apiKey.id}
                    className="flex items-center justify-between border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <Key className="h-5 w-5 text-gray-400" />
                        <div>
                          <h3 className="font-medium">{apiKey.name}</h3>
                          <p className="text-sm text-gray-600 font-mono">{apiKey.key}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>{apiKey.workspace.name}</span>
                        <span>Created {formatDate(apiKey.createdAt)}</span>
                        {apiKey.lastUsedAt && (
                          <span>Last used {formatDate(apiKey.lastUsedAt)}</span>
                        )}
                        {apiKey.expiresAt && (
                          <span className="text-orange-600">
                            Expires {formatDate(apiKey.expiresAt)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleCopyKey(apiKey.key)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteApiKey(apiKey.id, apiKey.name)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Show New API Key Dialog */}
      <Dialog open={showNewKey} onOpenChange={closeNewKeyDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>API Key Created Successfully!</DialogTitle>
            <DialogDescription>
              Make sure to copy your API key now. You won't be able to see it again!
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Your New API Key</Label>
              <div className="flex gap-2">
                <Input
                  value={newApiKey?.key || ""}
                  readOnly
                  className="font-mono text-sm"
                />
                <Button
                  onClick={() => handleCopyKey(newApiKey?.key)}
                  variant="outline"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <p className="text-sm text-orange-800">
                <strong>Important:</strong> Store this API key securely. For security reasons,
                we won't show it again.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={closeNewKeyDialog}>I've Saved My API Key</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* API Documentation Dialog */}
      <Dialog open={isDocsOpen} onOpenChange={setIsDocsOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>API Documentation</DialogTitle>
            <DialogDescription>
              Learn how to integrate ContentFlow AI into your applications
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">Authentication</h3>
              <p className="text-sm text-gray-600 mb-3">
                Include your API key in the request header:
              </p>
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
{`X-API-Key: your_api_key_here`}
              </pre>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Generate Content</h3>
              <p className="text-sm text-gray-600 mb-3">
                <strong>POST</strong> /api/v1/generate
              </p>
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
{`curl -X POST https://your-domain.com/api/v1/generate \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: your_api_key_here" \\
  -d '{
    "type": "BLOG_POST",
    "title": "AI in 2024",
    "prompt": "Write about AI trends",
    "metadata": {
      "tone": "professional",
      "length": "medium"
    }
  }'`}
              </pre>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Response</h3>
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
{`{
  "success": true,
  "data": {
    "id": "clx...",
    "content": "Generated content here...",
    "tokensUsed": 850,
    "creditsUsed": 1,
    "creditsRemaining": 99
  }
}`}
              </pre>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Content Types</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• BLOG_POST</li>
                <li>• SOCIAL_MEDIA</li>
                <li>• EMAIL</li>
                <li>• PRODUCT_DESCRIPTION</li>
                <li>• AD_COPY</li>
                <li>• VIDEO_SCRIPT</li>
                <li>• PRESS_RELEASE</li>
                <li>• SEO_CONTENT</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Rate Limits</h3>
              <p className="text-sm text-gray-600">
                API requests are limited by your workspace's credit balance. Each request
                consumes credits based on the tokens used.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setIsDocsOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}