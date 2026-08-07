'use client';

import React, { useState } from 'react';
import Icon from '../../../components/ui/AppIcon';

type PreferredRoomType = 'any' | 'self-contained' | 'shared';

interface HostelInterestFormProps {
  hostelId: string;
  hostelName: string;
}

const ROOM_TYPE_OPTIONS: { value: PreferredRoomType; label: string }[] = [
  { value: 'any', label: 'Any room type' },
  { value: 'self-contained', label: 'Self-contained' },
  { value: 'shared', label: 'Shared facilities' },
];

export default function HostelInterestForm({ hostelId, hostelName }: HostelInterestFormProps) {
  const [studentName, setStudentName] = useState('');
  const [studentContact, setStudentContact] = useState('');
  const [preferredRoomType, setPreferredRoomType] = useState<PreferredRoomType>('any');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!studentContact.trim()) {
      setError('Please enter your phone number or WhatsApp contact.');
      return;
    }

    if (studentContact.trim().length < 5) {
      setError('Please enter a valid contact number.');
      return;
    }

    setStatus('submitting');

    try {
      const response = await fetch('/api/interests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostel_id: hostelId,
          hostel_name: hostelName,
          student_name: studentName.trim() || undefined,
          student_contact: studentContact.trim(),
          preferred_room_type: preferredRoomType,
          message: message.trim() || undefined,
        }),
      });

      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || 'Unable to submit your interest at this time.');
      }

      setStatus('success');
      setStudentName('');
      setStudentContact('');
      setMessage('');
      setPreferredRoomType('any');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Unable to submit your interest.');
    }
  };

  return (
    <div className="space-y-4 rounded-3xl border border-navy/10 bg-cream p-5">
      <h3 className="text-lg font-semibold text-navy">Send an interest request</h3>
      <p className="text-sm text-graphite">Submit your contact and preferred room type, and the hostel admin will reach out.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm text-navy">
            Your name (optional)
            <input
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full rounded-3xl border border-navy/10 bg-white px-4 py-3 text-sm text-navy outline-none"
              placeholder="e.g. Jane Doe"
            />
          </label>
          <label className="space-y-2 text-sm text-navy">
            Phone or WhatsApp
            <input
              value={studentContact}
              onChange={(e) => setStudentContact(e.target.value)}
              className="w-full rounded-3xl border border-navy/10 bg-white px-4 py-3 text-sm text-navy outline-none"
              placeholder="+256 7XXXXXXXX"
              required
            />
          </label>
        </div>

        <label className="block text-sm text-navy">
          Preferred room type
          <select
            value={preferredRoomType}
            onChange={(e) => setPreferredRoomType(e.target.value as PreferredRoomType)}
            className="mt-2 w-full rounded-3xl border border-navy/10 bg-white px-4 py-3 text-sm text-navy outline-none"
          >
            {ROOM_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm text-navy">
          Message (optional)
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-2 w-full rounded-3xl border border-navy/10 bg-white px-4 py-3 text-sm text-navy outline-none resize-none"
            rows={4}
            placeholder="Any extra details for the hostel admin"
          />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        {status === 'success' && (
          <div className="rounded-3xl border border-teal/20 bg-teal-50 px-4 py-3 text-sm text-teal-700">
            Interest request sent successfully. The hostel admin can contact you shortly.
          </div>
        )}

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="inline-flex items-center gap-2 rounded-3xl bg-navy px-5 py-3 text-sm font-bold uppercase tracking-[0.24em] text-white transition hover:bg-navy-mid disabled:cursor-not-allowed disabled:bg-navy/40"
        >
          {status === 'submitting' ? 'Sending...' : 'Send request'}
          <Icon name="ArrowRightIcon" size={16} />
        </button>
      </form>
    </div>
  );
}
