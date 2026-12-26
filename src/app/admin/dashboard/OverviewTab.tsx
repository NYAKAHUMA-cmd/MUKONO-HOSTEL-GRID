import Icon from '../../../components/ui/AppIcon';
import { addMonths, formatDate, formatTime } from '../../../lib/dashboardFormat';
import type { HostelData } from '../../../lib/hostelData';
import { statusColors, type InterestRequest, type Tab } from './types';

interface OverviewTabProps {
  hostel: HostelData;
  interests: InterestRequest[];
  newInterestCount: number;
  boostSaving: boolean;
  boostMessage: string;
  onSelectTab: (tab: Tab) => void;
  onBoostToggle: () => void;
  onAcknowledge: (id: string) => void;
}

export default function OverviewTab({
  hostel,
  interests,
  newInterestCount,
  boostSaving,
  boostMessage,
  onSelectTab,
  onBoostToggle,
  onAcknowledge,
}: OverviewTabProps) {
  return (
  <div className="space-y-6">
    {/* Stats row */}
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Interest count */}
      <div className="bg-white rounded-3xl p-6 shadow-navy-sm border border-navy/5">
        <div className="flex items-start justify-between mb-4">
          <div className="w-10 h-10 rounded-2xl bg-ochre/15 flex items-center justify-center">
            <Icon name="InboxIcon" size={20} className="text-ochre" />
          </div>
          {newInterestCount > 0 && (
            <span className="bg-ochre text-navy text-xs font-black px-2 py-0.5 rounded-full">
              {newInterestCount} new
            </span>
          )}
        </div>
        <p className="text-3xl font-display font-light text-navy mb-1">{interests.length}</p>
        <p className="text-graphite text-xs font-medium uppercase tracking-widest">Interest Requests</p>
        <button
          onClick={() => onSelectTab('interests')}
          className="mt-4 text-ochre text-xs font-bold flex items-center gap-1 hover:gap-2 transition-all"
        >
          View all <Icon name="ArrowRightIcon" size={12} />
        </button>
      </div>

      {/* Subscription status */}
      <div className="bg-white rounded-3xl p-6 shadow-navy-sm border border-navy/5">
        <div className="flex items-start justify-between mb-4">
          <div className="w-10 h-10 rounded-2xl bg-teal/15 flex items-center justify-center">
            <Icon name="CreditCardIcon" size={20} className="text-teal" />
          </div>
        </div>
        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wide mb-2 ${statusColors[hostel.subscription_status]}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          {hostel.subscription_status}
        </div>
        <p className="text-graphite text-xs font-medium uppercase tracking-widest">Subscription</p>
        {hostel.subscription_status === 'trial' && (
          <p className="text-graphite-faint text-xs mt-1">
            Trial ends {formatDate(addMonths(hostel.trial_start_date, 4))}
          </p>
        )}
        <button
          onClick={() => onSelectTab('subscription')}
          className="mt-4 text-teal text-xs font-bold flex items-center gap-1 hover:gap-2 transition-all"
        >
          Manage <Icon name="ArrowRightIcon" size={12} />
        </button>
      </div>

      {/* Listing status */}
      <div className="bg-white rounded-3xl p-6 shadow-navy-sm border border-navy/5">
        <div className="flex items-start justify-between mb-4">
          <div className="w-10 h-10 rounded-2xl bg-navy/8 flex items-center justify-center">
            <Icon name="HomeIcon" size={20} className="text-navy" />
          </div>
          {hostel.verified && (
            <div className="flex items-center gap-1 bg-teal/10 border border-teal/20 rounded-full px-2 py-0.5">
              <Icon name="CheckBadgeIcon" size={12} className="text-teal" />
              <span className="text-teal text-2xs font-bold">Verified</span>
            </div>
          )}
        </div>
        <p className="text-navy font-bold text-sm mb-1">{hostel.name}</p>
        <p className="text-graphite text-xs">
          UGX {hostel.price_min.toLocaleString()} – {hostel.price_max.toLocaleString()} / sem
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] ${hostel.is_boosted ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
              {hostel.is_boosted ? 'Premium placement' : 'Standard listing'}
            </span>
          </div>
          <button
            type="button"
            onClick={onBoostToggle}
            disabled={boostSaving}
            className="rounded-3xl bg-navy px-4 py-3 text-xs font-bold uppercase tracking-[0.24em] text-white transition hover:bg-navy-mid disabled:cursor-not-allowed disabled:bg-navy/40"
          >
            {boostSaving ? 'Saving...' : hostel.is_boosted ? 'Disable premium' : 'Enable premium'}
          </button>
        </div>
        {boostMessage ? (
          <p className="mt-3 text-sm text-teal">{boostMessage}</p>
        ) : null}
      </div>
    </div>

    {/* Quick actions */}
    <div className="bg-white rounded-3xl p-6 shadow-navy-sm border border-navy/5">
      <h2 className="font-display font-light text-navy text-lg mb-4">Quick Actions</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { tab: 'edit' as Tab, icon: 'PencilSquareIcon', label: 'Edit Listing', color: 'bg-navy/8 text-navy' },
          { tab: 'photos' as Tab, icon: 'PhotoIcon', label: 'Manage Photos', color: 'bg-ochre/10 text-ochre' },
          { tab: 'interests' as Tab, icon: 'InboxIcon', label: 'View Interests', color: 'bg-teal/10 text-teal' },
          { tab: 'subscription' as Tab, icon: 'CreditCardIcon', label: 'Subscription', color: 'bg-navy/8 text-navy' },
        ].map((action) => (
          <button
            key={action.tab}
            onClick={() => onSelectTab(action.tab)}
            className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-cream hover:bg-cream-dark transition-colors border border-navy/5"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.color}`}>
              <Icon name={action.icon as any} size={18} />
            </div>
            <span className="text-navy text-xs font-bold text-center leading-tight">{action.label}</span>
          </button>
        ))}
      </div>
    </div>

    {/* Recent interests preview */}
    {interests.filter((i) => i.status === 'new').length > 0 && (
      <div className="bg-ochre/8 border border-ochre/20 rounded-3xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-light text-navy text-lg">New Interest Requests</h2>
          <button
            onClick={() => onSelectTab('interests')}
            className="text-ochre text-xs font-bold flex items-center gap-1"
          >
            View all <Icon name="ArrowRightIcon" size={12} />
          </button>
        </div>
        <div className="space-y-2">
          {interests.filter((i) => i.status === 'new').slice(0, 3).map((req) => (
            <div key={req.id} className="flex items-center justify-between bg-white rounded-2xl px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-ochre/15 flex items-center justify-center">
                  <Icon name="UserIcon" size={14} className="text-ochre" />
                </div>
                <div>
                  <p className="text-navy text-xs font-bold">
                    {req.student_contact || 'No contact provided'}
                  </p>
                  <p className="text-graphite-faint text-2xs">{formatDate(req.created_at)} at {formatTime(req.created_at)}</p>
                </div>
              </div>
              <button
                onClick={() => onAcknowledge(req.id)}
                className="text-xs font-bold text-teal hover:text-teal-light transition-colors"
              >
                Acknowledge
              </button>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>

  );
}
