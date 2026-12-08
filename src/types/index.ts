export interface User {
  id: string;
  email: string;
}

export interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface Patient {
  _id: string;
  name: string;
  age: number;
  phone: string;
  condition: string;
  doctorId: string | { _id: string; name: string; specialization: string; hospital: string };
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DashboardStats {
  totalDoctors: number;
  totalPatients: number;
  patientsPerDoctor: { doctorId: string; doctorName: string; count: number }[];
  dailyPatients: { date: string; count: number }[];
}

