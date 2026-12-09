import { DashboardClient } from "@/components/DashboardClient";
import { serverFetch } from "@/lib/server-api";
import { DashboardStats } from "@/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const initialData = await serverFetch<DashboardStats>("/api/dashboard/stats");
  return <DashboardClient initialData={initialData} />;
}
