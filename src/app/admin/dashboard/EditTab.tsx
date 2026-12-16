import Icon from '../../../components/ui/AppIcon';
import type { HostelData } from '../../../lib/hostelData';
import type { RoomStatus } from './types';

interface EditTabProps {
  hostel: HostelData;
  saving: boolean;
  saveSuccess: boolean;
  errorMessage: string;
  onChange: (patch: Partial<HostelData>) => void;
  onSave: () => void;
}

const roomStatuses: { value: RoomStatus; label: string }[] = [
  { value: 'available', label: 'Available' },
  { value: 'soon_available', label: 'Soon available' },
  { value: 'full', label: 'Full' },
];

const field = 'w-full rounded-2xl border border-navy/10 bg-cream px-4 py-3 text-sm text-navy outline-none focus:border-navy/30';
const label = 'mb-1.5 block text-xs font-bold uppercase tracking-[0.18em] text-graphite';

export default function EditTab({ hostel, saving, saveSuccess, errorMessage, onChange, onSave }: EditTabProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white p-6 shadow-navy-sm border border-navy/5">
        <h2 className="font-display font-light text-navy text-2xl">Edit listing</h2>
        <p className="text-graphite text-sm">Changes go live on the public listing as soon as you save.</p>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-navy-sm border border-navy/5 space-y-5">
        <div>
          <label className={label} htmlFor="name">Hostel name</label>
          <input id="name" className={field} value={hostel.name} onChange={(e) => onChange({ name: e.target.value })} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="price_min">Price from (UGX / semester)</label>
            <input id="price_min" type="number" min={0} className={field} value={hostel.price_min}
              onChange={(e) => onChange({ price_min: Number(e.target.value) })} />
          </div>
          <div>
            <label className={label} htmlFor="price_max">Price to (UGX / semester)</label>
            <input id="price_max" type="number" min={0} className={field} value={hostel.price_max}
              onChange={(e) => onChange({ price_max: Number(e.target.value) })} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="distance">Minutes from campus</label>
            <input id="distance" type="number" min={0} className={field} value={hostel.distance_from_campus_minutes}
              onChange={(e) => onChange({ distance_from_campus_minutes: Number(e.target.value) })} />
          </div>
          <div>
            <label className={label} htmlFor="room_status">Room status</label>
            <select id="room_status" className={field} value={hostel.room_status}
              onChange={(e) => onChange({ room_status: e.target.value as RoomStatus })}>
              {roomStatuses.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={label} htmlFor="whatsapp">WhatsApp contact</label>
          <input id="whatsapp" className={field} value={hostel.whatsapp} onChange={(e) => onChange({ whatsapp: e.target.value })} />
        </div>

        <div>
          <label className={label} htmlFor="house_rules">House rules</label>
          <textarea id="house_rules" rows={3} className={field} value={hostel.houseRules}
            onChange={(e) => onChange({ houseRules: e.target.value })} />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-navy">
            <input type="checkbox" checked={hostel.self_contained}
              onChange={(e) => onChange({ self_contained: e.target.checked })} />
            Self-contained
          </label>
          <label className="flex items-center gap-2 text-sm text-navy">
            <input type="checkbox" checked={hostel.verified}
              onChange={(e) => onChange({ verified: e.target.checked })} />
            Verified
          </label>
        </div>

        {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}
        {saveSuccess ? <p className="text-sm text-teal">Listing saved.</p> : null}

        <button type="button" onClick={onSave} disabled={saving}
          className="w-full rounded-3xl bg-navy px-6 py-3 text-xs font-bold uppercase tracking-[0.24em] text-white transition hover:bg-navy-mid disabled:bg-navy/40 sm:w-auto">
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>

      <div className="rounded-3xl border border-navy/10 bg-cream p-5 text-sm text-graphite flex items-start gap-3">
        <Icon name="InformationCircleIcon" size={18} className="mt-0.5 text-navy/60" />
        <p>Photos are managed on the Photos tab. Prices are stored per semester, not per month.</p>
      </div>
    </div>
  );
}
