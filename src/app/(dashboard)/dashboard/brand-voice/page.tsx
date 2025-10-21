// app/(dashboard)/dashboard/brand-voice/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/dashboard/header";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import BrandVoiceSettings from "@/components/workspace/BrandVoiceSettings";

export default function BrandVoicePage() {
  const [currentWorkspaceId, setCurrentWorkspaceId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchCurrentWorkspace();
  }, []);

  const fetchCurrentWorkspace = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/workspaces");
      if (response.ok) {
        const data = await response.json();
        if (data.workspaces?.length > 0) {
          setCurrentWorkspaceId(data.workspaces[0].id);
        }
      }
    } catch (error) {
      console.error("Failed to fetch workspace");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Header
        title="Brand Voice"
        description="Analyze and configure your brand's unique voice and writing style"
      />

      <div className="p-8">
        {isLoading ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
              <p className="text-gray-600">Loading workspace...</p>
            </CardContent>
          </Card>
        ) : currentWorkspaceId ? (
          <BrandVoiceSettings workspaceId={currentWorkspaceId} />
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-600">No workspace found. Please create a workspace first.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}