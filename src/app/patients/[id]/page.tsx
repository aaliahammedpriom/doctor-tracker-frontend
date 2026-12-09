"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { HeartbeatLogo } from "@/components/HeartbeatLogo";
import { apiFetch } from "@/lib/api";
import { Patient } from "@/types";

interface PatientDetailResponse {
  patient: Patient;
  relatedVisits: Patient[];
}

export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ["patient-detail", id],
    queryFn: () => apiFetch<PatientDetailResponse>(`/api/patients/${id}`),
  });

  return (
    <AppShell>
      <div className="dt-stack">
        <Link
          href="/patients"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Patients
        </Link>

        {isLoading && (
          <div className="py-12 flex flex-col items-center justify-center gap-2">
            <HeartbeatLogo size="md" />
            <p>Loading patient details...</p>
          </div>
        )}

        {error && (
          <div className="dt-card-pad rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error instanceof Error ? error.message : "Failed to load patient details"}
          </div>
        )}

        {data && (
          <>
            <div className="dt-card dt-card-pad">
              <h1>{data.patient.name}</h1>
              <p className="mt-1">
                Age: {data.patient.age} • Phone:{" "}
                <a href={`tel:${data.patient.phone}`} className="text-teal-700 hover:underline">
                  {data.patient.phone}
                </a>{" "}
                • Condition: {data.patient.condition}
              </p>
            </div>

            <div className="dt-card overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 font-semibold text-sm text-slate-900">
                Consulting Doctors ({data.relatedVisits.length})
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="dt-table-th">Doctor</th>
                      <th className="dt-table-th">Specialization</th>
                      <th className="dt-table-th">Hospital</th>
                      <th className="dt-table-th">Condition</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.relatedVisits.map((visit) => {
                      const doc = typeof visit.doctorId === "object" && visit.doctorId !== null ? visit.doctorId : null;
                      return (
                        <tr key={visit._id} className="hover:bg-slate-50">
                          <td className="dt-table-td font-medium">
                            {doc ? (
                              <Link href={`/doctors/${doc._id}`} className="text-teal-700 hover:underline">
                                {doc.name}
                              </Link>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="dt-table-td">{doc?.specialization || "—"}</td>
                          <td className="dt-table-td">{doc?.hospital || "—"}</td>
                          <td className="dt-table-td">{visit.condition}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

