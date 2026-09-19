export type InterestStatus = 'new' | 'acknowledged' | 'contacted' | 'closed';
export type PreferredRoomType = 'any' | 'self-contained' | 'shared';

export interface InterestRequest {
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

const interestRequests: InterestRequest[] = [];

function nextInterestId() {
  return `ir-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export function getInterestRequests(filter?: { hostel_id?: string; status?: InterestStatus }) {
  let results = interestRequests;
  if (filter?.hostel_id) {
    results = results.filter((interest) => interest.hostel_id === filter.hostel_id);
  }
  if (filter?.status) {
    results = results.filter((interest) => interest.status === filter.status);
  }
  return results.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
}

export function addInterestRequest(input: {
  hostel_id: string;
  hostel_name: string;
  student_name?: string;
  student_contact: string;
  preferred_room_type: PreferredRoomType;
  message?: string;
}) {
  const newRequest: InterestRequest = {
    id: nextInterestId(),
    created_at: new Date().toISOString(),
    status: 'new',
    ...input,
  };
  interestRequests.unshift(newRequest);
  return newRequest;
}

export function updateInterestRequestStatus(id: string, status: InterestStatus) {
  const index = interestRequests.findIndex((request) => request.id === id);
  if (index === -1) return null;
  interestRequests[index] = { ...interestRequests[index], status };
  return interestRequests[index];
}
