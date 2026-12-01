import { redirect } from "next/navigation";
import type React from "react";
import { getServerSession } from "@/lib/auth-server";
import type { TBetterAuthUser } from "@/types";

const ANALYTICS_ROLES = new Set(["financial_admin", "super_admin"]);

export default async function AnalyticsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  const role = (session?.user as TBetterAuthUser | undefined)?.role;

  if (!role || !ANALYTICS_ROLES.has(role)) {
    redirect("/dashboard");
  }

  return children;
}
