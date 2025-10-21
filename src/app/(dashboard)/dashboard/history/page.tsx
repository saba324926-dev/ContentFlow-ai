// app/(dashboard)/dashboard/history/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/dashboard/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Search, Trash2, Eye, Copy } from "lucide-react";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function HistoryPage() {
  const router = useRouter();
  const [contents, setContents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [selectedContent, setSelectedContent] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    fetchContents();
  }, [filterType]);

  const fetchContents = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (filterType !== "all") {
        params.append("type", filterType);
      }

      const response = await fetch(`/api/contents?${params}`);
      const data = await response.json();
      setContents(data.contents || []);
    } catch (error) {
      toast.error("Failed to load content history");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this content?")) return;

    try {
      const response = await fetch(`/api/contents/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete");
      }

      toast.success("Content deleted successfully");
      fetchContents();
    } catch (error) {
      toast.error("Failed to delete content");
    }
  };

  const handleView = async (id: string) => {
    try {
      const response = await fetch(`/api/contents/${id}`);
      const data = await response.json();
      setSelectedContent(data.content);
      setIsDialogOpen(true);
    } catch (error) {
      toast.error("Failed to load content");
    }
  };

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    toast.success("Copied to clipboard!");
  };

  const filteredContents = contents.filter((content) =>
    content.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    content.prompt.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <Header
        title="Content History"
        description="View and manage your generated content"
      />

      <div className="p-8">
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <CardTitle>All Content</CardTitle>
                <CardDescription>
                  {filteredContents.length} total content pieces
                </CardDescription>
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Search content..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-full md:w-64"
                  />
                </div>

                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="BLOG_POST">Blog Post</SelectItem>
                    <SelectItem value="SOCIAL_MEDIA">Social Media</SelectItem>
                    <SelectItem value="EMAIL">Email</SelectItem>
                    <SelectItem value="PRODUCT_DESCRIPTION">Product Description</SelectItem>
                    <SelectItem value="AD_COPY">Ad Copy</SelectItem>
                    <SelectItem value="VIDEO_SCRIPT">Video Script</SelectItem>
                    <SelectItem value="PRESS_RELEASE">Press Release</SelectItem>
                    <SelectItem value="SEO_CONTENT">SEO Content</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-gray-600">Loading content...</p>
              </div>
            ) : filteredContents.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-600 mb-4">No content found</p>
                <Button onClick={() => router.push("/dashboard/generate")}>
                  Generate Content
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredContents.map((content) => (
                  <div
                    key={content.id}
                    className="flex items-center justify-between border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">{content.title}</h3>
                      <p className="text-sm text-gray-600 truncate">
                        {content.prompt}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span className="px-2 py-1 bg-primary/10 text-primary rounded">
                          {content.type.replace(/_/g, " ")}
                        </span>
                        <span>{content.workspace.name}</span>
                        <span>{formatDate(content.createdAt)}</span>
                        <span>{content.creditsUsed} credits used</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleView(content.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleCopy(content.content)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(content.id)}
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

      {/* View Content Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedContent?.title}</DialogTitle>
            <DialogDescription>
              {selectedContent?.type.replace(/_/g, " ")} • {formatDate(selectedContent?.createdAt)}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium mb-2">Prompt</h4>
              <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                {selectedContent?.prompt}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-2">Generated Content</h4>
              <div className="prose prose-sm max-w-none bg-gray-50 p-4 rounded">
                <div className="whitespace-pre-wrap">{selectedContent?.content}</div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => handleCopy(selectedContent?.content)}
                className="flex-1"
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy Content
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}