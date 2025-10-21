// components/dashboard/sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Sparkles,
  History,
  CreditCard,
  Settings,
  LogOut,
  Folders,
  Key,
  BarChart3,
  BookTemplate,
  FileText,
  Users,
  Webhook,
  Mic2,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

// ✅ Define types for strong typing
interface MenuItem {
  title: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  description: string;
  badge?: string; // optional property
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

// ✅ Strongly typed menu structure
const menuSections: MenuSection[] = [
  {
    title: "Main",
    items: [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        description: "Overview & analytics",
      },
      {
        title: "Generate Content",
        href: "/dashboard/generate",
        icon: Sparkles,
        description: "AI content generation",
      },
      {
        title: "Content Library",
        href: "/dashboard/content",
        icon: FileText,
        description: "Manage your content",
      },
    ],
  },
  {
    title: "Content Tools",
    items: [
      {
        title: "Templates",
        href: "/dashboard/templates",
        icon: BookTemplate,
        description: "Content templates",
      },
      {
        title: "Brand Voice",
        href: "/dashboard/brand-voice",
        icon: Mic2,
        description: "Voice analysis & style",
        badge: "New", // ✅ badge is allowed now
      },
      {
        title: "History",
        href: "/dashboard/history",
        icon: History,
        description: "Generation history",
      },
    ],
  },
  {
    title: "Workspace",
    items: [
      {
        title: "Workspaces",
        href: "/dashboard/workspaces",
        icon: Folders,
        description: "Manage workspaces",
      },
      {
        title: "Team Members",
        href: "/dashboard/workspaces/members",
        icon: Users,
        description: "Manage team access",
      },
      {
        title: "Analytics",
        href: "/dashboard/analytics",
        icon: BarChart3,
        description: "Usage insights",
      },
    ],
  },
  {
    title: "Integrations",
    items: [
      {
        title: "API Keys",
        href: "/dashboard/workspaces/integrations/api-keys",
        icon: Key,
        description: "API access tokens",
      },
      {
        title: "Webhooks",
        href: "/dashboard/webhooks",
        icon: Webhook,
        description: "Event notifications",
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        title: "Billing",
        href: "/dashboard/billing",
        icon: CreditCard,
        description: "Plans & payments",
      },
      {
        title: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
        description: "Account preferences",
      },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname?.startsWith(href);
  };

  const toggleSection = (title: string) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      next.has(title) ? next.delete(title) : next.add(title);
      return next;
    });
  };

  return (
    <div className="flex h-full w-64 flex-col border-r bg-white">
      {/* Logo */}
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/dashboard" className="flex items-center space-x-2">
          <Sparkles className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold">ContentFlow</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-6">
        {menuSections.map((section) => {
          const isCollapsed = collapsedSections.has(section.title);

          return (
            <div key={section.title}>
              <button
                onClick={() => toggleSection(section.title)}
                className="flex items-center justify-between w-full px-2 py-1 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700 transition-colors"
              >
                <span>{section.title}</span>
                {isCollapsed ? (
                  <ChevronRight className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
              </button>

              {!isCollapsed && (
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center space-x-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors relative group",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "text-gray-700 hover:bg-gray-100"
                        )}
                      >
                        <Icon className="h-5 w-5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate">{item.title}</span>
                            {item.badge && (
                              <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-green-100 text-green-700 rounded">
                                {item.badge}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                          {item.description}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="border-t p-4">
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="mr-3 h-5 w-5" />
          Logout
        </Button>
      </div>
    </div>
  );
}
