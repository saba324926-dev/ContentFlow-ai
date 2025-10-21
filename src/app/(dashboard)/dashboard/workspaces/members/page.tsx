// app/(dashboard)/dashboard/workspace/members/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/dashboard/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  UserPlus,
  Users,
  Crown,
  Shield,
  User,
  Loader2,
  Trash2,
  Mail,
  Calendar,
} from "lucide-react";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";

export default function TeamMembersPage() {
  const [currentWorkspaceId, setCurrentWorkspaceId] = useState<string | null>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isInviting, setIsInviting] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [inviteData, setInviteData] = useState({
    email: "",
    role: "MEMBER",
  });

  useEffect(() => {
    fetchCurrentWorkspace();
  }, []);

  useEffect(() => {
    if (currentWorkspaceId) {
      fetchMembers();
    }
  }, [currentWorkspaceId]);

  const fetchCurrentWorkspace = async () => {
    try {
      const response = await fetch("/api/workspaces");
      if (response.ok) {
        const data = await response.json();
        if (data.workspaces?.length > 0) {
          setCurrentWorkspaceId(data.workspaces[0].id);
        }
      }
    } catch (error) {
      console.error("Failed to fetch workspace");
    }
  };

  const fetchMembers = async () => {
    if (!currentWorkspaceId) return;

    try {
      setIsLoading(true);
      const response = await fetch(`/api/workspaces/${currentWorkspaceId}/members`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch members");
      }

      const data = await response.json();
      setMembers(data.members || []);
    } catch (error) {
      console.error("Failed to fetch members:", error);
      toast.error("Failed to load team members");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorkspaceId) return;

    setIsInviting(true);

    try {
      const response = await fetch(
        `/api/workspaces/${currentWorkspaceId}/members`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(inviteData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to invite member");
      }

      toast.success("Member invited successfully!");
      setInviteData({ email: "", role: "MEMBER" });
      setInviteDialogOpen(false);
      fetchMembers();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsInviting(false);
    }
  };

  const handleUpdateRole = async (memberId: string, newRole: string) => {
    if (!currentWorkspaceId) return;

    try {
      const response = await fetch(
        `/api/workspaces/${currentWorkspaceId}/members/${memberId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role: newRole }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update role");
      }

      toast.success("Role updated successfully");
      fetchMembers();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!confirm(`Remove ${memberName} from the workspace?`)) return;
    if (!currentWorkspaceId) return;

    try {
      const response = await fetch(
        `/api/workspaces/${currentWorkspaceId}/members/${memberId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to remove member");
      }

      toast.success("Member removed successfully");
      fetchMembers();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "OWNER":
        return <Crown className="h-4 w-4 text-yellow-600" />;
      case "ADMIN":
        return <Shield className="h-4 w-4 text-blue-600" />;
      case "MEMBER":
        return <User className="h-4 w-4 text-gray-600" />;
      case "VIEWER":
        return <User className="h-4 w-4 text-gray-400" />;
      default:
        return <User className="h-4 w-4 text-gray-600" />;
    }
  };

  const getRoleBadge = (role: string) => {
    const badges: Record<string, { color: string; label: string }> = {
      OWNER: { color: "bg-yellow-100 text-yellow-800", label: "Owner" },
      ADMIN: { color: "bg-blue-100 text-blue-800", label: "Admin" },
      MEMBER: { color: "bg-gray-100 text-gray-800", label: "Member" },
      VIEWER: { color: "bg-gray-100 text-gray-600", label: "Viewer" },
    };
    const badge = badges[role] || badges.MEMBER;
    return <Badge className={badge.color}>{badge.label}</Badge>;
  };

  if (isLoading) {
    return (
      <>
        <Header
          title="Team Members"
          description="Manage your workspace team and permissions"
        />
        <div className="p-8 text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading team members...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Team Members"
        description="Manage your workspace team and permissions"
      />

      <div className="p-8 space-y-6">
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{members.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Admins</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {members.filter((m) => m.role === "ADMIN" || m.role === "OWNER").length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Members</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {members.filter((m) => m.role === "MEMBER").length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Viewers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {members.filter((m) => m.role === "VIEWER").length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Members List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Workspace Members</CardTitle>
                <CardDescription>
                  Invite and manage team members
                </CardDescription>
              </div>

              <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Invite Member
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Invite Team Member</DialogTitle>
                    <DialogDescription>
                      Invite a user to join this workspace by email
                    </DialogDescription>
                  </DialogHeader>

                  <form onSubmit={handleInviteMember}>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="colleague@example.com"
                          value={inviteData.email}
                          onChange={(e) =>
                            setInviteData({ ...inviteData, email: e.target.value })
                          }
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          User must have an account to be invited
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="role">Role</Label>
                        <Select
                          value={inviteData.role}
                          onValueChange={(value) =>
                            setInviteData({ ...inviteData, role: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="VIEWER">Viewer - Read only</SelectItem>
                            <SelectItem value="MEMBER">Member - Can create & edit</SelectItem>
                            <SelectItem value="ADMIN">Admin - Full access</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setInviteDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isInviting}>
                        {isInviting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Inviting...
                          </>
                        ) : (
                          "Send Invite"
                        )}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {members.length > 0 ? (
              <div className="space-y-4">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      {/* Avatar */}
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                        {member.user?.image ? (
                          <img
                            src={member.user.image}
                            alt={member.user.name || "User"}
                            className="h-12 w-12 rounded-full"
                          />
                        ) : (
                          <span className="text-lg font-medium">
                            {member.user?.name?.[0]?.toUpperCase() || "U"}
                          </span>
                        )}
                      </div>

                      {/* User Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{member.user?.name || "Unknown"}</p>
                          {getRoleBadge(member.role)}
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {member.user?.email}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Joined {formatDistanceToNow(new Date(member.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                      {getRoleIcon(member.role)}
                      <Select
                        value={member.role}
                        onValueChange={(value) => handleUpdateRole(member.id, value)}
                        disabled={member.role === "OWNER"}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="VIEWER">Viewer</SelectItem>
                          <SelectItem value="MEMBER">Member</SelectItem>
                          <SelectItem value="ADMIN">Admin</SelectItem>
                          {member.role === "OWNER" && (
                            <SelectItem value="OWNER">Owner</SelectItem>
                          )}
                        </SelectContent>
                      </Select>

                      {member.role !== "OWNER" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            handleRemoveMember(
                              member.id,
                              member.user?.name || "this user"
                            )
                          }
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 font-medium mb-2">No team members yet</p>
                <p className="text-sm text-gray-500 mb-4">
                  Invite your team to start collaborating
                </p>
                <Button onClick={() => setInviteDialogOpen(true)}>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Invite Your First Member
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
