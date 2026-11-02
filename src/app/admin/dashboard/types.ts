export type SubscriptionStatus = 'trial' | 'active' | 'lapsed';
export type RoomStatus = 'available' | 'soon_available' | 'full';
export type InterestStatus = 'new' | 'acknowledged' | 'contacted' | 'closed';
export type PreferredRoomType = 'any' | 'self-contained' | 'shared';
export type Tab = 'overview' | 'edit' | 'interests' | 'subscription' | 'photos';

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

export interface Photo {
  id: string;
  url: string;
  alt: string;
  sort_order: number;
}

export const statusColors: Record<SubscriptionStatus, string> = {
  trial: 'bg-ochre/15 text-ochre border-ochre/30',
  active: 'bg-teal/15 text-teal border-teal/30',
  lapsed: 'bg-red-50 text-red-600 border-red-200',
};
