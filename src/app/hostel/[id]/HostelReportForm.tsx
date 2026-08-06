"use client";

import React, { useState } from 'react';
import Icon from '../../../components/ui/AppIcon';
import { addReport } from '../../../lib/reportData';

interface HostelReportFormProps {
  hostelId: string;
  hostelName: string;
}

const reasons = ['Wrong info', 'Scam', "Hostel doesn't exist", 'Other'] as const;
type Reason = (typeof reasons)[number];

export default function HostelReportForm({ hostelId, hostelName }: HostelReportFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState<Reason>('Wrong info');
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reason) {
      setError('Please select a reason.');
      return;
    }

    addReport({
      hostelId,
      hostelName,
      reason,
      details: details.trim() || undefined,
    });

    setSubmitted(true);
    setIsOpen(false);
    setDetails('');
    setError('');
  };

  return (
    <div className="space-y-4 rounded-3xl border border-navy/10 bg-cream p-5">
      <button
        type="button"
        onClick={() => {
          setIsOpen((current) => !current);
          setSubmitted(false);
        }}
        className="inline-flex items-center gap-2 rounded-3xl bg-ochre px-5 py-3 text-sm font-bold uppercase tracking-[0.24em] text-navy transition hover:bg-ochre/90"
      >
        <Icon name="FlagIcon" size={16} />
        Report a problem with this listing
      </button>

      {isOpen && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-navy/10 bg-white p-5 shadow-navy-sm">
          <div>
            <label htmlFor="report-reason" className="block text-sm font-semibold text-navy">
              Reason
            </label>
            <select
              id="report-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value as Reason)}
              className="mt-2 w-full rounded-3xl border border-navy/10 bg-cream px-4 py-3 text-sm text-navy outline-none"
            >
              {reasons.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="report-details" className="block text-sm font-semibold text-navy">
              Additional details (optional)
            </label>
            <textarea
              id="report-details"
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              rows={4}
              className="mt-2 w-full rounded-3xl border border-navy/10 bg-cream px-4 py-3 text-sm text-navy outline-none resize-none"
              placeholder="Tell us more about the issue..."
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="rounded-3xl bg-navy px-5 py-3 text-sm font-bold uppercase tracking-[0.24em] text-white transition hover:bg-navy-mid"
            >
              Submit report
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-3xl border border-navy/10 bg-white px-5 py-3 text-sm font-bold uppercase tracking-[0.24em] text-navy transition hover:bg-navy/5"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {submitted && (
        <div className="rounded-3xl border border-teal/20 bg-teal-50 p-4 text-sm text-teal-700">
          Thanks, we&apos;ll look into it.
        </div>
      )}
    </div>
  );
}
