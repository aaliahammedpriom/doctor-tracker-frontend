"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Stethoscope, Users } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { DashboardStats } from "@/types";

export function DashboardClient({ initialData }: { initialData: DashboardStats | null }) {
  const router = useRouter();
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => apiFetch<DashboardStats>("/api/dashboard/stats"),
    initialData: initialData ?? undefined,
  });

  return (
    <AppShell>
      <div className="dt-stack">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of doctors, patients, and recent activity</p>
        </div>

        {isLoading && (
          <div className="dt-grid-stats">
            <div className="h-24 dt-card animate-pulse" />
            <div className="h-24 dt-card animate-pulse" />
          </div>
        )}

        {error && (
          <div className="dt-card-pad rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error instanceof Error ? error.message : "Failed to load dashboard stats"}
          </div>
        )}

        {data && (
          <>
            <div className="dt-grid-stats">
              <Link href="/doctors" className="dt-card dt-card-pad flex items-center justify-between hover:border-teal-400 hover:shadow-md transition-all">
                <div>
                  <p className="font-medium">Total Doctors</p>
                  <p className="dt-stat-value">{data.totalDoctors}</p>
                </div>
                <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Stethoscope className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
              </Link>

              <Link href="/patients" className="dt-card dt-card-pad flex items-center justify-between hover:border-blue-400 hover:shadow-md transition-all">
                <div>
                  <p className="font-medium">Total Patients</p>
                  <p className="dt-stat-value">{data.totalPatients}</p>
                </div>
                <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Users className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
              </Link>
            </div>

            <div className="dt-grid-charts">
              <div className="dt-card dt-card-pad">
                <h2 className="mb-2 sm:mb-4">Patients per Doctor</h2>
                {data.patientsPerDoctor.length === 0 ? (
                  <p className="py-12 text-center">No patient data yet</p>
                ) : (
                  <div className="dt-chart-box">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.patientsPerDoctor} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="doctorName" tick={{ fontSize: 11 }} />
                        <YAxis width={28} allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar
                          dataKey="count"
                          fill="#0d9488"
                          radius={[6, 6, 0, 0]}
                          className="cursor-pointer"
                          onClick={(entry) => {
                            if (entry?.doctorId) {
                              router.push(`/doctors/${entry.doctorId}`);
                            }
                          }}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="dt-card dt-card-pad">
                <h2 className="mb-2 sm:mb-4">Patients Added (Last 30 Days)</h2>
                {data.dailyPatients.length === 0 ? (
                  <p className="py-12 text-center">No recent activity</p>
                ) : (
                  <div className="dt-chart-box">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.dailyPatients} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis width={28} allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="count"
                          stroke="#2563eb"
                          strokeWidth={2}
                          dot={{ r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

