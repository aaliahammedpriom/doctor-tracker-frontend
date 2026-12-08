"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, ChevronLeft, ChevronRight, X, Eye } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { Doctor, Pagination } from "@/types";

interface DoctorsResponse {
  doctors: Doctor[];
  pagination: Pagination;
}

export default function DoctorsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    name: "",
    specialization: "",
    hospital: "",
    phone: "",
    email: "",
  });
  const [formError, setFormError] = useState("");

  const queryParams = new URLSearchParams({
    page: String(page),
    limit: "10",
    ...(search && { search }),
    ...(from && { from }),
    ...(to && { to }),
  }).toString();

  const { data, isLoading, error } = useQuery({
    queryKey: ["doctors", queryParams],
    queryFn: () => apiFetch<DoctorsResponse>(`/api/doctors?${queryParams}`),
  });

  const createMutation = useMutation({
    mutationFn: (payload: typeof form) =>
      apiFetch<Doctor>("/api/doctors", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      setShowModal(false);
      setForm({ name: "", specialization: "", hospital: "", phone: "", email: "" });
      setFormError("");
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : "Failed to create doctor");
    },
  });

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    createMutation.mutate(form);
  };

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="sticky top-14 md:top-0 z-20 bg-slate-50 pt-3 md:pt-6 pb-3 -mt-4 md:-mt-8 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900">Doctors</h1>
              <p className="text-xs md:text-sm text-slate-500">Manage doctors and view their assigned patients</p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Doctor
            </button>
          </div>

          {/* Search & Filters */}
          <div className="bg-white rounded-xl border border-slate-200 p-2.5 md:p-4 space-y-2 md:space-y-0 md:grid md:grid-cols-3 md:gap-3 md:items-end">
            <div className="grid grid-cols-4 gap-2 sm:block">
              <div className="col-span-3">
                <label className="hidden md:block text-xs font-medium text-slate-500 mb-1">Search</label>
                <div className="relative">
                  <Search className="h-4 w-4 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search name, specialization, hospital..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="w-full pl-8 pr-2.5 py-1.5 md:py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>
              <button
                onClick={() => setShowModal(true)}
                aria-label="Add Doctor"
                className="sm:hidden col-span-1 flex items-center justify-center bg-teal-600 hover:bg-teal-700 text-white rounded-lg py-1.5"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 md:col-span-2">
              <div>
                <label className="block text-[11px] md:text-xs font-medium text-slate-500 mb-0.5 md:mb-1">From Date</label>
                <input
                  type="date"
                  value={from}
                  onChange={(e) => {
                    setFrom(e.target.value);
                    setPage(1);
                  }}
                  aria-label="From date"
                  className="w-full px-2 md:px-3 py-1.5 md:py-2 border border-slate-300 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-[11px] md:text-xs font-medium text-slate-500 mb-0.5 md:mb-1">To Date</label>
                <input
                  type="date"
                  value={to}
                  onChange={(e) => {
                    setTo(e.target.value);
                    setPage(1);
                  }}
                  aria-label="To date"
                  className="w-full px-2 md:px-3 py-1.5 md:py-2 border border-slate-300 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading doctors...</div>
          ) : error ? (
            <div className="p-8 text-center text-sm text-red-600">
              {error instanceof Error ? error.message : "Error loading doctors"}
            </div>
          ) : !data?.doctors.length ? (
            <div className="p-8 text-center text-sm text-slate-500">No doctors found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Specialization</th>
                    <th className="px-4 py-3">Hospital</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.doctors.map((doc) => (
                    <tr key={doc._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{doc.name}</td>
                      <td className="px-4 py-3 text-slate-600">{doc.specialization}</td>
                      <td className="px-4 py-3 text-slate-600">{doc.hospital}</td>
                      <td className="px-4 py-3 text-slate-600">{doc.phone}</td>
                      <td className="px-4 py-3 text-slate-600">{doc.email}</td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/doctors/${doc._id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Patients
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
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

      {/* Add Doctor Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Add New Doctor</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-3">
              {(["name", "specialization", "hospital", "phone", "email"] as const).map((field) => (
                <div key={field}>
                  <label className="block text-xs font-medium text-slate-700 capitalize mb-1">
                    {field}
                  </label>
                  <input
                    type={field === "email" ? "email" : "text"}
                    required
                    value={form[field]}
                    onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              ))}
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
                  disabled={createMutation.isPending}
                  className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-medium"
                >
                  {createMutation.isPending ? "Saving..." : "Create Doctor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}

