export interface ReportItem {
  id: string;
  hostelId: string;
  hostelName: string;
  created_at: string;
  reason: string;
  details?: string;
  reporter_name?: string;
  reporter_contact?: string;
  resolved: boolean;
}

const reports: ReportItem[] = [
  {
    id: 'r1',
    hostelId: 'h1',
    hostelName: 'Sunrise Hostel',
    created_at: '2025-05-10T09:30:00Z',
    reason: 'Wrong info',
    details: 'No hot water in the showers.',
    reporter_name: 'John K',
    reporter_contact: '+256712345678',
    resolved: false,
  },
  {
    id: 'r2',
    hostelId: 'h7',
    hostelName: 'Eagle Lodge',
    created_at: '2025-05-05T12:00:00Z',
    reason: 'Hostel doesn\'t exist',
    details: 'The listing address is fake and the property isn\'t real.',
    reporter_name: 'Mary A',
    reporter_contact: '+256701234567',
    resolved: false,
  },
  {
    id: 'r3',
    hostelId: 'h4',
    hostelName: 'Green Acres',
    created_at: '2025-04-20T08:00:00Z',
    reason: 'Scam',
    details: 'Suspected pest activity in kitchen.',
    resolved: true,
  },
];

function nextReportId() {
  return `r${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export function getReports(): ReportItem[] {
  return reports;
}

export function addReport(report: Omit<ReportItem, 'id' | 'created_at' | 'resolved'>): ReportItem {
  const newReport: ReportItem = {
    id: nextReportId(),
    created_at: new Date().toISOString(),
    resolved: false,
    ...report,
  };
  reports.unshift(newReport);
  return newReport;
}

export function deleteReportsByHostelId(hostelId: string) {
  for (let i = reports.length - 1; i >= 0; i -= 1) {
    if (reports[i].hostelId === hostelId) {
      reports.splice(i, 1);
    }
  }
}
