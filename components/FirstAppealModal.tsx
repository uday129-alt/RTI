'use client';

import { useState } from 'react';
import { FileText, Send, X, AlertTriangle, CheckCircle2, Download, Edit3 } from 'lucide-react';
import { RtiRequestItem } from '@/data/mockData';
import { generateFirstAppealDraft } from '@/lib/firstAppeal';

interface FirstAppealModalProps {
  app: RtiRequestItem;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (updatedApp: RtiRequestItem) => void;
}

export default function FirstAppealModal({ app, isOpen, onClose, onSuccess }: FirstAppealModalProps) {
  const initialDraft = app.firstAppeal?.draft || generateFirstAppealDraft(app);
  const [draftText, setDraftText] = useState(initialDraft);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedAppealNo, setSubmittedAppealNo] = useState<string | null>(
    app.firstAppeal?.status === 'SUBMITTED' ? app.firstAppeal?.appealNumber || 'FA-DEMO-2026-000127' : null
  );
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmitAppeal = async () => {
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/rti/first-appeal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: app.applicationNumber || app.referenceNumber || app._id,
          updatedDraft: draftText,
          grounds: 'No response was recorded within the statutory 30-day period under Section 19(1) of RTI Act 2005.'
        })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSubmittedAppealNo(data.appealNumber);
        if (onSuccess && data.request) {
          onSuccess(data.request);
        }
      } else {
        setError(data.error || 'Failed to submit First Appeal.');
      }
    } catch {
      setError('Network error submitting First Appeal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-300">

        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50 rounded-t-xl">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-lg">
            <FileText className="w-5 h-5 text-amber-700" />
            <span>First Appeal — Section 19(1) RTI Act 2005</span>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-slate-900 text-sm">

          {/* Success State */}
          {submittedAppealNo ? (
            <div className="bg-emerald-50 border-2 border-emerald-400 rounded-xl p-6 text-center space-y-4">
              <div className="w-14 h-14 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9 text-emerald-700" />
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider bg-emerald-100 px-3 py-1 rounded border border-emerald-300">
                  Demo First Appeal Submitted
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 pt-2">
                  First Appeal Recorded Successfully
                </h2>
                <p className="text-sm text-slate-700 max-w-md mx-auto">
                  Your First Appeal has been submitted in this prototype under Section 19(1) of RTI Act 2005.
                </p>
              </div>

              <div className="bg-white border border-slate-300 rounded-lg p-4 max-w-sm mx-auto space-y-1">
                <span className="text-xs text-slate-500 font-semibold uppercase">First Appeal Number</span>
                <div className="text-2xl font-mono font-bold text-slate-900 tracking-wide">
                  {submittedAppealNo}
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3.5 text-xs text-blue-950 text-left space-y-1">
                <strong>Prototype Notice:</strong> This is a simulated First Appeal submission for hackathon prototype testing. In a production system, this would be submitted to the First Appellate Authority.
              </div>

              <div className="pt-2">
                <button
                  onClick={onClose}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-6 py-2.5 rounded text-sm transition-colors"
                >
                  Close &amp; View Application Timeline
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Notice */}
              <div className="bg-amber-50 border border-amber-300 rounded-lg p-4 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-amber-950 text-base">
                  <AlertTriangle className="w-5 h-5 text-amber-700 flex-shrink-0" />
                  <span>30-Day Response Overdue Notice</span>
                </div>
                <p className="text-slate-800 text-xs sm:text-sm leading-relaxed">
                  No response was recorded for application <strong>{app.applicationNumber || app.referenceNumber}</strong> within 30 days. Under Section 19(1) of the RTI Act 2005, you have the right to file a First Appeal.
                </p>
              </div>

              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Your First Appeal Draft</h3>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-xs text-amber-800 font-semibold hover:underline flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Grounds</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setIsEditing(false)}
                    className="text-xs bg-slate-800 text-white font-semibold px-2.5 py-1 rounded"
                  >
                    Done Editing
                  </button>
                )}
              </div>

              {/* Draft Box */}
              {!isEditing ? (
                <pre className="bg-slate-50 border border-slate-300 rounded-lg p-4 text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">
                  {draftText}
                </pre>
              ) : (
                <textarea
                  rows={10}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  className="w-full bg-white border border-amber-500 rounded p-4 text-xs font-mono text-slate-900 outline-none leading-relaxed"
                />
              )}

              {error && (
                <div className="bg-red-50 border border-red-300 rounded p-3 text-xs text-red-900 font-medium">
                  {error}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        {!submittedAppealNo && (
          <div className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-xl flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              onClick={onClose}
              disabled={submitting}
              className="w-full sm:w-auto bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-semibold px-5 py-2.5 rounded text-sm transition-colors"
            >
              Cancel
            </button>

            <button
              onClick={handleSubmitAppeal}
              disabled={submitting}
              className="w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded text-sm transition-colors flex items-center justify-center gap-2"
            >
              {submitting ? (
                <span>Submitting Appeal…</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Demo First Appeal</span>
                </>
              )}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
