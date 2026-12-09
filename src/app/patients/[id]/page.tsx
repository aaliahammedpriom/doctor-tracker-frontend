"use client";

import { useState, FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { HeartbeatLogo } from "@/components/HeartbeatLogo";
import { apiFetch } from "@/lib/api";
import { Doctor, Patient } from "@/types";

interface PatientDetailResponse {
  patient: Patient;
  relatedVisits: Patient[];
}

export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [showAddModal, setShowAddModal] = useState(false);
  const [doctorId, setDoctorId] = useState("");
  const [condition, setCondition] = useState("");
  const [formError, setFormError] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["patient-detail", id],
    queryFn: () => apiFetch<PatientDetailResponse>(`/api/patients/${id}`),
  });

  const { data: doctorsData } = useQuery({
    queryKey: ["doctors-all"],
    queryFn: () => apiFetch<{ doctors: Doctor[] }>("/api/doctors?limit=50"),
    enabled: showAddModal,
  });

  const addDoctorMutation = useMutation({
    mutationFn: async () => {
      if (!data) throw new Error("Patient data not loaded");
      const [res] = await Promise.all([
        apiFetch<Patient>(`/api/doctors/${doctorId}/patients`, {
          method: "POST",
          body: JSON.stringify({
            name: data.patient.name,
            age: data.patient.age,
            phone: data.patient.phone,
            condition,
          }),
        }),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patient-detail", id] });
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      setShowAddModal(false);
      setDoctorId("");
      setCondition("");
      setFormError("");
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : "Failed to assign doctor");
    },
  });

  const handleAssign = (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    addDoctorMutation.mutate();
  };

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
            <div className="dt-card dt-card-pad flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h1>{data.patient.name}</h1>
                <p className="mt-1">
                  Age: {data.patient.age} • Phone:{" "}
                  <a href={`tel:${data.patient.phone}`} className="text-teal-700 hover:underline">
                    {data.patient.phone}
                  </a>{" "}
                  • Condition: {data.patient.condition}
                </p>
              </div>
              <button onClick={() => setShowAddModal(true)} className="dt-btn-primary">
                <Plus className="h-4 w-4" />
                Add Doctor
              </button>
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

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="dt-card max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2>Assign Doctor to {data?.patient.name}</h2>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            {formError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                {formError}
              </div>
            )}
            <form onSubmit={handleAssign} className="space-y-3">
              <div>
                <label>Doctor</label>
                <select
                  required
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  className="dt-input"
                >
                  <option value="">Select a doctor</option>
                  {doctorsData?.doctors.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.specialization})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label>Condition / Problem</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Migraine, Checkup..."
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="dt-input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="dt-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={addDoctorMutation.isPending} className="dt-btn-primary">
                  {addDoctorMutation.isPending ? <HeartbeatLogo size="sm" className="text-white" /> : "Assign Doctor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}

