"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, ChevronLeft, ChevronRight, X, Eye } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { HeartbeatLogo } from "@/components/HeartbeatLogo";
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
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);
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
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(from && { from }),
    ...(to && { to }),
  }).toString();

  const { data, isLoading, error } = useQuery({
    queryKey: ["doctors", queryParams],
    queryFn: () => apiFetch<DoctorsResponse>(`/api/doctors?${queryParams}`),
  });

  const createMutation = useMutation({
    mutationFn: async (payload: typeof form) => {
      const [res] = await Promise.all([
        apiFetch<Doctor>("/api/doctors", {
          method: "POST",
          body: JSON.stringify(payload),
        }),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
      return res;
    },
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
      <div className="space-y-3">
        <div className="dt-sticky-header">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1>Doctors</h1>
              <p>Manage doctors and view their assigned patients</p>
            </div>
            <button onClick={() => setShowModal(true)} className="hidden sm:inline-flex dt-btn-primary">
              <Plus className="h-4 w-4" />
              Add Doctor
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
                    placeholder="Search name, specialization, hospital..."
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
                onClick={() => setShowModal(true)}
                aria-label="Add Doctor"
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
                    <th className="dt-table-th">Name</th>
                    <th className="dt-table-th">Specialization</th>
                    <th className="dt-table-th">Hospital</th>
                    <th className="dt-table-th">Phone</th>
                    <th className="dt-table-th">Email</th>
                    <th className="dt-table-th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.doctors.map((doc) => (
                    <tr key={doc._id} className="hover:bg-slate-50">
                      <td className="dt-table-td font-medium text-slate-900">
                        <Link href={`/doctors/${doc._id}`} className="text-teal-700 hover:underline">
                          {doc.name}
                        </Link>
                      </td>
                      <td className="dt-table-td">{doc.specialization}</td>
                      <td className="dt-table-td">{doc.hospital}</td>
                      <td className="dt-table-td">
                        <a href={`tel:${doc.phone}`} className="text-teal-700 hover:underline">
                          {doc.phone}
                        </a>
                      </td>
                      <td className="dt-table-td">
                        <a
                          href={`https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(doc.email)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-teal-700 hover:underline"
                        >
                          {doc.email}
                        </a>
                      </td>
                      <td className="dt-table-td text-right">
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
                  className="dt-btn-primary"
                >
                  {createMutation.isPending ? <HeartbeatLogo size="sm" className="text-white" /> : "Create Doctor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}

