import { documents } from './dataStore';
import type { InterestStatus, PreferredRoomType } from './interestData';
import type { ReportItem } from './reportData';

export interface StoredInterest {
  id: string;
  hostel_id: string;
  hostel_name: string;
  student_name?: string;
  student_contact: string;
  preferred_room_type: PreferredRoomType;
  message?: string;
  status: InterestStatus;
  created_at: string;
}

export interface StoredReport {
  id: string;
  hostel_id: string;
  hostel_name: string;
  reason: string;
  details?: string;
  created_at: string;
  resolved: boolean;
}

function id(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

const byNewest = <T extends { created_at: string }>(a: T, b: T) => b.created_at.localeCompare(a.created_at);

/* ---------------- interests ---------------- */

export async function listStoredInterests(filter?: { hostel_id?: string; status?: InterestStatus }): Promise<StoredInterest[]> {
  const stored = ((await documents.interests.read()) as StoredInterest[] | null) ?? [];
  return stored
    .filter((item) => (filter?.hostel_id ? item.hostel_id === filter.hostel_id : true))
    .filter((item) => (filter?.status ? item.status === filter.status : true))
    .sort(byNewest);
}

export async function createStoredInterest(input: Omit<StoredInterest, 'id' | 'created_at' | 'status'>): Promise<StoredInterest> {
  const stored = ((await documents.interests.read()) as StoredInterest[] | null) ?? [];
  const interest: StoredInterest = {
    ...input,
    id: id('ir'),
    status: 'new',
    created_at: new Date().toISOString(),
  };
  await documents.interests.write([interest, ...stored]);
  return interest;
}

export async function setStoredInterestStatus(interestId: string, status: InterestStatus): Promise<StoredInterest | null> {
  const stored = ((await documents.interests.read()) as StoredInterest[] | null) ?? [];
  const index = stored.findIndex((item) => item.id === interestId);
  if (index === -1) return null;
  stored[index] = { ...stored[index], status };
  await documents.interests.write(stored);
  return stored[index];
}

export async function deleteStoredInterestsForHostel(hostelId: string): Promise<void> {
  const stored = ((await documents.interests.read()) as StoredInterest[] | null) ?? [];
  await documents.interests.write(stored.filter((item) => item.hostel_id !== hostelId));
}

/* ---------------- reports ---------------- */

export async function createStoredReport(input: Omit<StoredReport, 'id' | 'created_at' | 'resolved'>): Promise<StoredReport> {
  const stored = ((await documents.reports.read()) as StoredReport[] | null) ?? [];
  const report: StoredReport = { ...input, id: id('rp'), created_at: new Date().toISOString(), resolved: false };
  await documents.reports.write([report, ...stored]);
  return report;
}

export async function listStoredReports(): Promise<StoredReport[]> {
  const stored = ((await documents.reports.read()) as StoredReport[] | null) ?? [];
  return [...stored].sort(byNewest);
}

export async function setStoredReportResolved(id: string, resolved: boolean): Promise<StoredReport | null> {
  const stored = ((await documents.reports.read()) as StoredReport[] | null) ?? [];
  const index = stored.findIndex((item) => item.id === id);
  if (index === -1) return null;
  stored[index] = { ...stored[index], resolved };
  await documents.reports.write(stored);
  return stored[index];
}

export async function deleteStoredReport(id: string): Promise<boolean> {
  const stored = ((await documents.reports.read()) as StoredReport[] | null) ?? [];
  const next = stored.filter((item) => item.id !== id);
  if (next.length === stored.length) return false;
  await documents.reports.write(next);
  return true;
}

export async function deleteStoredReportsForHostel(hostelId: string): Promise<void> {
  const stored = ((await documents.reports.read()) as StoredReport[] | null) ?? [];
  await documents.reports.write(stored.filter((item) => item.hostel_id !== hostelId));
}

export type { ReportItem };
