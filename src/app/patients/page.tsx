"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, ChevronLeft, ChevronRight, Pencil, Trash2, X, Plus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ConfirmModal } from "@/components/ConfirmModal";
import { HeartbeatLogo } from "@/components/HeartbeatLogo";
import { apiFetch } from "@/lib/api";
import { Doctor, Patient, Pagination } from "@/types";

interface PatientsResponse {
  patients: Patient[];
  pagination: Pagination;
}

export default function PatientsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [editForm, setEditForm] = useState({ name: "", age: "", phone: "", condition: "" });
  const [editError, setEditError] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({ doctorId: "", name: "", age: "", phone: "", condition: "" });
  const [addError, setAddError] = useState("");
  const [deletingPatient, setDeletingPatient] = useState<Patient | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [debouncedAddQuery, setDebouncedAddQuery] = useState("");
  const [showAddSuggestions, setShowAddSuggestions] = useState(false);

  useEffect(() => {
    const q = addForm.name.trim() || addForm.phone.trim();
    const timer = setTimeout(() => setDebouncedAddQuery(q), 250);
    return () => clearTimeout(timer);
  }, [addForm.name, addForm.phone]);

  const { data: addSuggestionsData } = useQuery({
    queryKey: ["patient-add-suggestions", debouncedAddQuery],
    queryFn: () =>
      apiFetch<{ patients: Patient[] }>(
        `/api/patients?search=${encodeURIComponent(debouncedAddQuery)}&limit=5`
      ),
    enabled: showAddModal && debouncedAddQuery.length >= 2,
  });

  const queryParams = new URLSearchParams({
    page: String(page),
    limit: "10",
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(from && { from }),
    ...(to && { to }),
  }).toString();

  const { data, isLoading, error } = useQuery({
    queryKey: ["patients", queryParams],
    queryFn: () => apiFetch<PatientsResponse>(`/api/patients?${queryParams}`),
  });

  const { data: doctorsData } = useQuery({
    queryKey: ["doctors-all"],
    queryFn: () => apiFetch<{ doctors: Doctor[] }>("/api/doctors?limit=50"),
    enabled: showAddModal,
  });

  const addMutation = useMutation({
    mutationFn: async (payload: typeof addForm) => {
      const endpoint = payload.doctorId
        ? `/api/doctors/${payload.doctorId}/patients`
        : "/api/patients";
      const [res] = await Promise.all([
        apiFetch<Patient>(endpoint, {
          method: "POST",
          body: JSON.stringify({
            name: payload.name,
            age: Number(payload.age),
            phone: payload.phone,
            condition: payload.condition,
          }),
        }),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      setShowAddModal(false);
      setAddForm({ doctorId: "", name: "", age: "", phone: "", condition: "" });
      setAddError("");
    },
    onError: (err) => {
      setAddError(err instanceof Error ? err.message : "Failed to add patient");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Record<string, unknown> }) => {
      const [res] = await Promise.all([
        apiFetch<Patient>(`/api/patients/${id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        }),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      setEditing(null);
      setEditError("");
    },
    onError: (err) => {
      setEditError(err instanceof Error ? err.message : "Failed to update patient");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const [res] = await Promise.all([
        apiFetch(`/api/patients/${id}`, { method: "DELETE" }),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      setDeletingPatient(null);
    },
  });

  const openEdit = (p: Patient) => {
    setEditing(p);
    setEditForm({
      name: p.name,
      age: String(p.age),
      phone: p.phone,
      condition: p.condition,
    });
    setEditError("");
    setEditLoading(true);
    setTimeout(() => setEditLoading(false), 1500);
  };

  const handleUpdate = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateMutation.mutate({
      id: editing._id,
      payload: {
        name: editForm.name,
        age: Number(editForm.age),
        phone: editForm.phone,
        condition: editForm.condition,
      },
    });
  };

  return (
    <AppShell>
      <div className="space-y-3">
        <div className="dt-sticky-header">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1>Patients</h1>
              <p>Search, filter, edit, and manage all patients</p>
            </div>
            <button onClick={() => setShowAddModal(true)} className="hidden sm:inline-flex dt-btn-primary">
              <Plus className="h-4 w-4" />
              Add Patient
            </button>
          </div>

          {/* Search & Filters */}
          <div className="dt-card p-2 md:p-3 space-y-2 md:space-y-0 md:grid md:grid-cols-3 md:gap-3 md:items-end">
            <div className="grid grid-cols-4 gap-2 sm:block">
              <div className="col-span-3">
                <label className="hidden md:block">Search</label>
                <div className="relative">
                  <Search className="h-4 w-4 text-slate-400 absolute left-2.5 top-2" />
                  <input
                    type="text"
                    placeholder="Search name, phone, condition, doctor..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="dt-input pl-8"
                  />
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                aria-label="Add Patient"
                className="sm:hidden col-span-1 dt-btn-primary"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 md:col-span-2">
              <div>
                <label>From Date</label>
                <input
                  type="date"
                  value={from}
                  onChange={(e) => {
                    setFrom(e.target.value);
                    setPage(1);
                  }}
                  aria-label="From date"
                  className="dt-input"
                />
              </div>
              <div>
                <label>To Date</label>
                <input
                  type="date"
                  value={to}
                  onChange={(e) => {
                    setTo(e.target.value);
                    setPage(1);
                  }}
                  aria-label="To date"
                  className="dt-input"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="dt-card overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading patients...</div>
          ) : error ? (
            <div className="p-8 text-center text-sm text-red-600">
              {error instanceof Error ? error.message : "Error loading patients"}
            </div>
          ) : !data?.patients.length ? (
            <div className="p-8 text-center text-sm text-slate-500">No patients found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                  <tr>
                    <th className="dt-table-th">Name</th>
                    <th className="dt-table-th">Age</th>
                    <th className="dt-table-th">Phone</th>
                    <th className="dt-table-th">Condition</th>
                    <th className="dt-table-th">Doctor</th>
                    <th className="dt-table-th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.patients.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50">
                      <td className="dt-table-td font-medium text-slate-900">
                        <Link href={`/patients/${p._id}`} className="text-teal-700 hover:underline">
                          {p.name}
                        </Link>
                      </td>
                      <td className="dt-table-td">{p.age}</td>
                      <td className="dt-table-td">
                        <a href={`tel:${p.phone}`} className="text-teal-700 hover:underline">
                          {p.phone}
                        </a>
                      </td>
                      <td className="dt-table-td">{p.condition}</td>
                      <td className="dt-table-td">
                        {typeof p.doctorId === "object" && p.doctorId !== null ? (
                          <Link
                            href={`/doctors/${p.doctorId._id}`}
                            className="text-teal-700 hover:underline font-medium"
                          >
                            {p.doctorId.name}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="dt-table-td text-right space-x-1 md:space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => openEdit(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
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

          {data && data.pagination.totalPages > 1 && (
            <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-sm text-slate-600">
              <span>
                Page {data.pagination.page} of {data.pagination.totalPages} ({data.pagination.total} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="p-1.5 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  disabled={page >= data.pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="p-1.5 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Patient Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Add New Patient</h2>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            {addError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                {addError}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAddError("");
                addMutation.mutate(addForm);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Doctor (Optional)</label>
                <select
                  value={addForm.doctorId}
                  onChange={(e) => setAddForm({ ...addForm, doctorId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">No Doctor (Unassigned)</option>
                  {doctorsData?.doctors.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.specialization})
                    </option>
                  ))}
                </select>
              </div>
              <div className="relative">
                <label className="block text-xs font-medium text-slate-700 mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={addForm.name}
                  onFocus={() => setShowAddSuggestions(true)}
                  onChange={(e) => {
                    setAddForm({ ...addForm, name: e.target.value });
                    setShowAddSuggestions(true);
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                {showAddSuggestions && addSuggestionsData?.patients && addSuggestionsData.patients.length > 0 && (
                  <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                    {addSuggestionsData.patients.map((sp) => (
                      <button
                        key={sp._id}
                        type="button"
                        onClick={() => {
                          setAddForm({
                            ...addForm,
                            name: sp.name,
                            age: String(sp.age),
                            phone: sp.phone,
                          });
                          setShowAddSuggestions(false);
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
                  value={addForm.age}
                  onChange={(e) => setAddForm({ ...addForm, age: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                <input
                  type="text"
                  required
                  value={addForm.phone}
                  onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Condition</label>
                <input
                  type="text"
                  required
                  value={addForm.condition}
                  onChange={(e) => setAddForm({ ...addForm, condition: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addMutation.isPending}
                  className="dt-btn-primary"
                >
                  {addMutation.isPending ? <HeartbeatLogo size="sm" className="text-white" /> : "Add Patient"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Patient Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Edit Patient</h2>
              <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {editError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                {editError}
              </div>
            )}

            {editLoading ? (
              <div className="py-10 flex flex-col items-center justify-center gap-2">
                <HeartbeatLogo size="md" />
                <p>Loading patient details...</p>
              </div>
            ) : (
            <form onSubmit={handleUpdate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Age</label>
                <input
                  type="number"
                  required
                  min={0}
                  max={150}
                  value={editForm.age}
                  onChange={(e) => setEditForm({ ...editForm, age: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                <input
                  type="text"
                  required
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Condition</label>
                <input
                  type="text"
                  required
                  value={editForm.condition}
                  onChange={(e) => setEditForm({ ...editForm, condition: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="dt-btn-primary"
                >
                  {updateMutation.isPending ? (
                    <>
                      <HeartbeatLogo size="sm" className="text-white" />
                      <span>Saving</span>
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
            )}
          </div>
        </div>
      )}
      <ConfirmModal
        open={!!deletingPatient}
        title="Delete Patient"
        message={`Are you sure you want to delete "${deletingPatient?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onConfirm={() => deletingPatient && deleteMutation.mutate(deletingPatient._id)}
        onCancel={() => setDeletingPatient(null)}
      />
    </AppShell>
  );
}

