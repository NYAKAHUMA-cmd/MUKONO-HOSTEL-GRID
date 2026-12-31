"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '../../../components/ui/AppIcon';
import AdminGuard from '../../../components/AdminGuard';
import { signOutAdmin } from '../../../lib/adminAuth';
import type { StoredReport } from '../../../lib/recordStore';

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ReportsInboxPage() {
  const router = useRouter();
  const [reports, setReports] = useState<StoredReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    setError('');
    try {
      const response = await fetch('/api/reports', { cache: 'no-store' });
      const body = await response.json();
      if (!response.ok) {
        throw new Error(body?.message || body?.error || 'Unable to load reports.');
      }
      setReports(Array.isArray(body) ? body : []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const handleSignOut = () => {
    signOutAdmin();
    router.replace('/admin/login');
  };

  const handleResolve = async (report: StoredReport) => {
    setUpdatingId(report.id);
    setError('');
    try {
      const response = await fetch(`/api/reports/${encodeURIComponent(report.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resolved: !report.resolved }),
      });
      const body = await response.json();
      if (!response.ok) {
        throw new Error(body?.error || 'Unable to update report.');
      }
      setReports((current) => current.map((item) => (item.id === report.id ? body : item)));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update report.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (reportId: string) => {
    setUpdatingId(reportId);
    setError('');
    try {
      const response = await fetch(`/api/reports/${encodeURIComponent(reportId)}`, { method: 'DELETE' });
      const body = await response.json();
      if (!response.ok) {
        throw new Error(body?.error || 'Unable to delete report.');
      }
      setReports((current) => current.filter((item) => item.id !== reportId));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to delete report.');
    } finally {
      setUpdatingId(null);
    }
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

        {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}
        {loading ? (
          <p className="py-8 text-center text-graphite">Loading reports...</p>
        ) : reports.length === 0 ? (
          <p className="rounded-2xl border border-navy/6 bg-white p-6 text-center text-graphite">No reports have been submitted.</p>
        ) : (
          <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="bg-white rounded-2xl p-4 border border-navy/6">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-navy text-sm font-bold">{report.hostel_name}</p>
                  <p className="text-graphite-faint text-2xs">Hostel ID: {report.hostel_id}</p>
                </div>
                <div className="text-graphite-faint text-2xs">{formatDate(report.created_at)}</div>
              </div>
              <p className="text-graphite text-sm mb-2"><span className="font-semibold">Reason:</span> {report.reason}</p>
              <p className="text-graphite text-sm mb-3">{report.details || 'No additional details provided.'}</p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={updatingId === report.id}
                  onClick={() => void handleResolve(report)}
                  className="text-teal text-xs font-bold flex items-center gap-2 disabled:opacity-50"
                >
                  <Icon name="CheckIcon" size={14} /> {report.resolved ? 'Reopen' : 'Resolve'}
                </button>
                <button
                  type="button"
                  disabled={updatingId === report.id}
                  onClick={() => void handleDelete(report.id)}
                  className="text-red-600 text-xs font-bold flex items-center gap-2 disabled:opacity-50"
                >
                  <Icon name="TrashIcon" size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
          </div>
        )}
      </div>
      </main>
    </AdminGuard>
  );
}
