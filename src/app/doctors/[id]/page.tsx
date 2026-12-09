"use client";

import { useState, useEffect, FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus, Trash2, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ConfirmModal } from "@/components/ConfirmModal";
import { HeartbeatLogo } from "@/components/HeartbeatLogo";
import { apiFetch } from "@/lib/api";
import { Doctor, Patient } from "@/types";

interface DoctorPatientsResponse {
  doctor: Doctor;
  patients: Patient[];
}

export default function DoctorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", age: "", phone: "", condition: "" });
  const [formError, setFormError] = useState("");
  const [deletingPatient, setDeletingPatient] = useState<Patient | null>(null);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const q = form.name.trim() || form.phone.trim();
    const timer = setTimeout(() => setDebouncedQuery(q), 250);
    return () => clearTimeout(timer);
  }, [form.name, form.phone]);

  const { data: suggestionsData } = useQuery({
    queryKey: ["patient-suggestions", debouncedQuery],
    queryFn: () =>
      apiFetch<{ patients: Patient[] }>(
        `/api/patients?search=${encodeURIComponent(debouncedQuery)}&limit=5`
      ),
    enabled: showModal && debouncedQuery.length >= 2,
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ["doctor-patients", id],
    queryFn: () => apiFetch<DoctorPatientsResponse>(`/api/doctors/${id}/patients`),
  });

  const addPatientMutation = useMutation({
    mutationFn: async (payload: { name: string; age: number; phone: string; condition: string }) => {
      const [res] = await Promise.all([
        apiFetch<Patient>(`/api/doctors/${id}/patients`, {
          method: "POST",
          body: JSON.stringify(payload),
        }),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctor-patients", id] });
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      setShowModal(false);
      setForm({ name: "", age: "", phone: "", condition: "" });
      setFormError("");
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : "Failed to add patient");
    },
  });

  const deletePatientMutation = useMutation({
    mutationFn: async (patientId: string) => {
      const [res] = await Promise.all([
        apiFetch(`/api/doctors/${id}/patients/${patientId}`, { method: "DELETE" }),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctor-patients", id] });
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      setDeletingPatient(null);
    },
  });

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    addPatientMutation.mutate({
      name: form.name,
      age: Number(form.age),
      phone: form.phone,
      condition: form.condition,
    });
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <Link
          href="/doctors"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Doctors
        </Link>

        {isLoading && <div className="p-8 text-center text-sm text-slate-500">Loading...</div>}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error instanceof Error ? error.message : "Failed to load doctor details"}
          </div>
        )}

        {data && (
          <>
            <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{data.doctor.name}</h1>
                <p className="text-sm text-slate-600 mt-1">
                  {data.doctor.specialization} • {data.doctor.hospital}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  <a href={`tel:${data.doctor.phone}`} className="text-teal-700 hover:underline">
                    {data.doctor.phone}
                  </a>{" "}
                  •{" "}
                  <a
                    href={`https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(data.doctor.email)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-700 hover:underline"
                  >
                    {data.doctor.email}
                  </a>
                </p>
              </div>
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg"
              >
                <Plus className="h-4 w-4" />
                Add Patient
              </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 font-semibold text-sm text-slate-900">
                Assigned Patients ({data.patients.length})
              </div>
              {data.patients.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  No patients assigned to this doctor yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Age</th>
                        <th className="px-4 py-3">Phone</th>
                        <th className="px-4 py-3">Condition</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {data.patients.map((p) => (
                        <tr key={p._id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-medium text-slate-900">
                            <Link href={`/patients/${p._id}`} className="text-teal-700 hover:underline">
                              {p.name}
                            </Link>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{p.age}</td>
                          <td className="px-4 py-3 text-slate-600">
                            <a href={`tel:${p.phone}`} className="text-teal-700 hover:underline">
                              {p.phone}
                            </a>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{p.condition}</td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => setDeletingPatient(p)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 text-xs font-medium"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Add Patient</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleAdd} className="space-y-3">
              <div className="relative">
                <label className="block text-xs font-medium text-slate-700 mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    setShowSuggestions(true);
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                {showSuggestions && suggestionsData?.patients && suggestionsData.patients.length > 0 && (
                  <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                    {suggestionsData.patients.map((sp) => (
                      <button
                        key={sp._id}
                        type="button"
                        onClick={() => {
                          setForm({
                            ...form,
                            name: sp.name,
                            age: String(sp.age),
                            phone: sp.phone,
                          });
                          setShowSuggestions(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-teal-50 flex items-center justify-between border-b border-slate-100 last:border-0"
                      >
                        <span className="font-medium text-slate-800">{sp.name}</span>
                        <span className="text-slate-500">
                          {sp.age}y • {sp.phone}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Age</label>
                <input
                  type="number"
                  required
                  min={0}
                  max={150}
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                <input
                  type="text"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Condition</label>
                <input
                  type="text"
                  required
                  value={form.condition}
                  onChange={(e) => setForm({ ...form, condition: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addPatientMutation.isPending}
                  className="dt-btn-primary"
                >
                  {addPatientMutation.isPending ? <HeartbeatLogo size="sm" className="text-white" /> : "Add Patient"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmModal
        open={!!deletingPatient}
        title="Delete Patient"
        message={`Are you sure you want to remove "${deletingPatient?.name}" from this doctor's list?`}
        confirmLabel="Delete"
        loading={deletePatientMutation.isPending}
        onConfirm={() => deletingPatient && deletePatientMutation.mutate(deletingPatient._id)}
        onCancel={() => setDeletingPatient(null)}
      />
    </AppShell>
  );
}

