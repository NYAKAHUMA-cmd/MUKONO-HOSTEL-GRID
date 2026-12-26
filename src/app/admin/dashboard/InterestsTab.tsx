import Icon from '../../../components/ui/AppIcon';
import { formatDate, formatTime } from '../../../lib/dashboardFormat';
import type { InterestRequest } from './types';

interface InterestsTabProps {
  interests: InterestRequest[];
  newInterestCount: number;
  onRefresh: () => void;
  onAcknowledge: (id: string) => void;
}

export default function InterestsTab({
  interests,
  newInterestCount,
  onRefresh,
  onAcknowledge,
}: InterestsTabProps) {
  return (
  <div className="space-y-6">
    <div className="rounded-3xl bg-white p-6 shadow-navy-sm border border-navy/5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-display font-light text-navy text-2xl">Interest Requests</h2>
        <p className="text-graphite text-sm">Incoming student inquiries for your hostel are displayed here.</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onRefresh}
          className="rounded-3xl border border-navy/10 bg-cream px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-navy transition hover:bg-white"
        >
          Refresh
        </button>
        <div className="rounded-3xl bg-ochre/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-ochre">
          {newInterestCount} new
        </div>
      </div>
    </div>

    {interests.length === 0 ? (
      <div className="rounded-3xl bg-cream p-6 text-center text-graphite">
        No interest requests have been submitted yet.
      </div>
    ) : (
      <div className="space-y-4">
        {interests.map((interest) => (
          <div key={interest.id} className="rounded-3xl bg-white p-6 shadow-navy-sm border border-navy/5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-teal/10 flex items-center justify-center">
                    <Icon name="UserIcon" size={18} className="text-teal" />
                  </div>
                  <div>
                    <p className="text-navy font-semibold text-sm">{interest.student_name || 'Anonymous student'}</p>
                    <p className="text-graphite text-xs">{interest.student_contact}</p>
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <div className="rounded-2xl bg-cream px-3 py-2 text-xs font-semibold text-navy">Preferred: {interest.preferred_room_type}</div>
                  <div className="rounded-2xl bg-cream px-3 py-2 text-xs font-semibold text-navy">Status: {interest.status}</div>
                  <div className="rounded-2xl bg-cream px-3 py-2 text-xs font-semibold text-navy">Created: {formatDate(interest.created_at)}</div>
                </div>
              </div>
              <div className="flex flex-col gap-2 items-start sm:items-end">
                <div className="text-right">
                  <p className="text-graphite-faint text-xs">Hostel</p>
                  <p className="text-navy font-semibold text-sm">{interest.hostel_name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onAcknowledge(interest.id)}
                  className="rounded-3xl bg-teal px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-white transition hover:bg-teal-dark"
                >
                  Mark acknowledged
                </button>
              </div>
            </div>

            {interest.message ? (
              <div className="mt-4 rounded-3xl bg-cream px-4 py-3 text-sm text-graphite">
                <p className="font-semibold text-navy text-sm mb-1">Student message</p>
                <p>{interest.message}</p>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    )}
  </div>

  );
}
