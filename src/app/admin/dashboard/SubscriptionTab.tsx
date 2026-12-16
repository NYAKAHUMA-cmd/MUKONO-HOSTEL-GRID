import Icon from '../../../components/ui/AppIcon';
import type { HostelData } from '../../../lib/hostelData';
import { formatDate, addMonths } from '../../../lib/dashboardFormat';
import { statusColors } from './types';

interface SubscriptionTabProps {
  hostel: HostelData;
  saving: boolean;
  onRenew: () => void;
}

const TRIAL_MONTHS = 4;

export default function SubscriptionTab({ hostel, saving, onRenew }: SubscriptionTabProps) {
  const trialEnds = hostel.trial_start_date ? addMonths(hostel.trial_start_date, TRIAL_MONTHS) : null;
  const expiry = hostel.subscription_expiry_date || trialEnds;
  const isBoosted = hostel.is_boosted;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white p-6 shadow-navy-sm border border-navy/5">
        <h2 className="font-display font-light text-navy text-2xl">Subscription</h2>
        <p className="text-graphite text-sm">Premium placement puts this listing above unboosted hostels.</p>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-navy-sm border border-navy/5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-graphite">Current status</p>
            <div className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold uppercase ${statusColors[hostel.subscription_status]}`}>
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {hostel.subscription_status}
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-graphite">
              {hostel.subscription_status === 'active' ? 'Renews' : 'Runs until'}
            </p>
            <p className="mt-2 text-sm font-semibold text-navy">{expiry ? formatDate(expiry) : 'Not set'}</p>
          </div>
        </div>

        <dl className="mt-6 grid gap-3 border-t border-navy/10 pt-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs uppercase tracking-[0.18em] text-graphite">Premium placement</dt>
            <dd className="mt-1 font-semibold text-navy">{isBoosted ? 'On' : 'Off'}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.18em] text-graphite">Trial length</dt>
            <dd className="mt-1 font-semibold text-navy">{TRIAL_MONTHS} months</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.18em] text-graphite">Trial started</dt>
            <dd className="mt-1 font-semibold text-navy">
              {hostel.trial_start_date ? formatDate(hostel.trial_start_date) : '—'}
            </dd>
          </div>
        </dl>

        <button type="button" onClick={onRenew} disabled={saving}
          className="mt-6 w-full rounded-3xl bg-navy px-6 py-3 text-xs font-bold uppercase tracking-[0.24em] text-white transition hover:bg-navy-mid disabled:bg-navy/40 sm:w-auto">
          {saving ? 'Renewing…' : `Renew for ${TRIAL_MONTHS} months`}
        </button>

        <p className="mt-4 flex items-start gap-2 text-xs text-graphite">
          <Icon name="ExclamationTriangleIcon" size={14} className="mt-0.5 text-ochre" />
          Renewal is a direct status change. There is no payment processor, so nothing is charged.
        </p>
      </div>

      <div className="rounded-3xl border border-navy/10 bg-cream p-5 text-sm text-graphite">
        Lapsed hostels drop out of public search until renewed. Premium placement is toggled from the
        Overview tab.
      </div>
    </div>
  );
}
