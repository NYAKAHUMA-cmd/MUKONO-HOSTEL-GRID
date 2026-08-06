"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import Icon from '../../../components/ui/AppIcon';
import AdminGuard from '../../../components/AdminGuard';
import { signOutAdmin } from '../../../lib/adminAuth';
import { getReports, type ReportItem } from '../../../lib/reportData';

const MOCK_REPORTS: ReportItem[] = getReports();

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ReportsInboxPage() {
  const router = useRouter();

  const handleSignOut = () => {
    signOutAdmin();
    router.replace('/admin/login');
  };

  return (
    <AdminGuard>
      <main className="min-h-screen bg-cream">
        <div className="bg-navy px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-40">
          <button type="button" onClick={() => router.push('/home')} className="flex items-center gap-3 text-white">
            <span className="text-white font-display font-light">Mukono Hostel Grid</span>
          </button>
          <div className="flex items-center gap-3">
            <button type="button" onClick={handleSignOut} className="text-white/60 text-xs">Sign out</button>
          </div>
        </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="font-display font-light text-navy text-2xl mb-2">Reports Inbox</h1>
        <p className="text-graphite text-sm mb-6">Manage and resolve reports submitted by students.</p>

        <div className="space-y-4">
          {MOCK_REPORTS.map((r) => (
            <div key={r.id} className="bg-white rounded-2xl p-4 border border-navy/6">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-navy text-sm font-bold">{r.reporter_name || 'Anonymous'}</p>
                  <p className="text-graphite-faint text-2xs">{r.reporter_contact || 'No contact'}</p>
                </div>
                <div className="text-graphite-faint text-2xs">{formatDate(r.created_at)}</div>
              </div>
              <p className="text-graphite text-sm mb-2"><span className="font-semibold">Reason:</span> {r.reason}</p>
              <p className="text-graphite text-sm mb-3">{r.details || 'No additional details provided.'}</p>
              <div className="flex items-center gap-3">
                <button className="text-teal text-xs font-bold flex items-center gap-2">
                  <Icon name="CheckIcon" size={14} /> Resolve
                </button>
                <button className="text-red-600 text-xs font-bold flex items-center gap-2">
                  <Icon name="TrashIcon" size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      </main>
    </AdminGuard>
  );
}
