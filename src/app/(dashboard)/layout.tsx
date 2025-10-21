// src/app/(dashboard)/layout.tsx

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Sidebar } from "@/components/dashboard/sidebar";
import { SessionProvider } from "@/components/providers/session-provider";
import { ClientSideProvider } from "@/components/providers/client-side-provider";

export const metadata = {
  title: "Dashboard | ContentFlow AI",
  description: "AI-powered content generation platform",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  return (
    <SessionProvider session={session}>
      <ClientSideProvider>
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-auto bg-gray-50">
            {children}
          </main>
        </div>
      </ClientSideProvider>
    </SessionProvider>
  );
}