import { api } from "../../api";

export interface Service {
  _id?: string;
  name: string;
  durationMinutes: number;
  priceINR: number;
  description: string;
  agenda?: string[];
}

export interface AvailableSlot {
  date: string;
  times: string[];
}

export interface Review {
  studentName: string;
  studentRole: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Expert {
  _id: string;
  id?: string;
  name: string;
  designation: string;
  company: string;
  avatarUrl: string;
  avatarBg?: string;
  experienceYears: number;
  domain: string;
  skills: string[];
  bio: string;
  about?: string[];
  rating: number;
  reviewCount: number;
  featured?: boolean;
  isApproved?: boolean;
  isActive?: boolean;
  services: Service[];
  availableSlots: AvailableSlot[];
  reviews?: Review[];
}

export interface Booking {
  _id: string;
  id?: string;
  bookingReference: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  targetRole: string;
  notes?: string;
  expert: string;
  expertName: string;
  expertCompany: string;
  expertDesignation: string;
  expertAvatarUrl?: string;
  serviceType: string;
  date: string;
  time: string;
  durationMinutes: number;
  priceINR: number;
  status: "confirmed" | "completed" | "cancelled" | "rescheduled";
  paymentStatus: string;
  transactionRef: string;
  paymentMethod: string;
  meetingLink: string;
  createdAt: string;
}

export interface CreateBookingPayload {
  expertId: string;
  serviceType: string;
  date: string;
  time: string;
  targetRole: string;
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
  notes?: string;
  paymentMethod?: string;
  transactionRef?: string;
}

export async function fetchExperts(filters?: {
  search?: string;
  domain?: string;
  serviceType?: string;
}): Promise<Expert[]> {
  const query = new URLSearchParams();
  if (filters?.search) query.set("search", filters.search);
  if (filters?.domain && filters.domain !== "all") query.set("domain", filters.domain);
  if (filters?.serviceType && filters.serviceType !== "all") query.set("serviceType", filters.serviceType);
  const suffix = query.size ? `?${query.toString()}` : "";
  const response = await api(`/api/experts${suffix}`);
  return response.data;
}

export async function fetchExpertById(id: string): Promise<Expert> {
  const response = await api(`/api/experts/${encodeURIComponent(id)}`);
  return response.data;
}

export async function createBooking(payload: CreateBookingPayload): Promise<Booking> {
  const response = await api("/api/bookings", {
    method: "POST",
    body: payload,
  });
  return response.data;
}

export interface MyBookingsResponse {
  candidateBookings: Booking[];
  mentorBookings: Booking[];
  isMentor: boolean;
  mentorProfiles: Expert[];
}

export async function fetchMyBookings(): Promise<MyBookingsResponse> {
  const response = await api("/api/bookings/my");
  return {
    candidateBookings: response.candidateBookings || response.data || [],
    mentorBookings: response.mentorBookings || [],
    isMentor: Boolean(response.isMentor),
    mentorProfiles: response.mentorProfiles || [],
  };
}

export async function cancelBooking(id: string): Promise<Booking> {
  const response = await api(`/api/bookings/${encodeURIComponent(id)}/cancel`, {
    method: "PATCH",
  });
  return response.data;
}

export async function completeBooking(id: string): Promise<Booking> {
  const response = await api(`/api/bookings/${encodeURIComponent(id)}/complete`, {
    method: "PATCH",
  });
  return response.data;
}

export async function applyAsMentor(formData: FormData): Promise<{ application: any; expert: Expert; message: string }> {
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const response = await fetch(`${API_URL}/api/experts/apply`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Failed to submit mentor application.");
  }
  return {
    application: data.data?.application,
    expert: data.data?.expert,
    message: data.message,
  };
}
