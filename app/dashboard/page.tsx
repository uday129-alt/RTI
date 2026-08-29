'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import {
  FileText, Download, Plus, Clock, Building,
  RefreshCw, ChevronDown, ChevronUp, CheckCircle2, Circle,
  Search, X, AlertCircle, ShieldCheck, AlertTriangle, Send,
  Flame, Info, Sparkles
} from 'lucide-react';
import { RtiRequestItem } from '@/data/mockData';
import FirstAppealModal from '@/components/FirstAppealModal';
import { getTranslation } from '@/lib/i18n';
import { useLanguage } from '@/lib/LanguageContext';
import { evaluateSpecialAppealStatus } from '@/lib/classification';


// Extended Timeline Stages including 30-day First Appeal
const EXTENDED_TIMELINE_STAGES = [
  {
    key: 'Application Submitted',
    label: 'Application Submitted',
    description: 'Your RTI application was recorded in the Central RTI portal system.'
  },
  {
    key: 'Payment Confirmed',
    label: 'Payment Confirmed',
    description: 'The Central RTI application fee of ₹10 has been confirmed.'
  },
  {
    key: 'Sent to Public Authority',
    label: 'Sent to Central Public Authority',
    description: 'Your application has been forwarded to the designated Central Public Information Officer (CPIO).'
  },
  {
    key: 'Under Processing',
    label: 'Under Processing',
    description: 'The Central Public Authority is processing your request under the RTI Act, 2005.'
  },
  {
    key: 'Response not received within 30 days',
    label: 'Response not received within 30 days',
    description: 'Statutory 30-day response period expired with no response recorded under Section 7(1).'
  },
  {
    key: 'First Appeal Prepared',
    label: 'First Appeal Prepared',
    description: 'First Appeal prepared automatically under Section 19(1) based on citizen preference.'
  },
  {
    key: 'First Appeal Submitted',
    label: 'First Appeal Submitted',
    description: 'Demo First Appeal recorded and submitted to First Appellate Authority.'
  },
  {
    key: 'Response Received',
    label: 'Response Received',
    description: 'The Central Public Authority has provided an official response to your RTI application.'
  }
];

function ApplicationTimeline({ request, onReviewAppeal, lang = 'en' }: { request: RtiRequestItem; onReviewAppeal?: (app: RtiRequestItem) => void; lang?: string }) {
  const completedKeys = new Set((request.timeline || []).map(t => t.event));

  // Determine applicable stages based on whether response arrived or appeal prepared
  const isOverdue = request.status === 'RESPONSE_OVERDUE' || request.firstAppeal?.status === 'PREPARED' || request.firstAppeal?.status === 'SUBMITTED';

  const stagesToDisplay = EXTENDED_TIMELINE_STAGES.filter(stage => {
    if (stage.key.includes('First Appeal') || stage.key.includes('30 days')) {
      return isOverdue;
    }
    return true;
  });

  return (
    <div className="space-y-4 py-4 font-normal text-slate-900">

      {/* Overdue Notification Banner inside Timeline */}
      {isOverdue && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-bold text-amber-950 text-base">
              <AlertTriangle className="w-5 h-5 text-amber-700 flex-shrink-0" />
              <span>{getTranslation(lang, 'firstAppealNotice')}</span>
            </div>
            <p className="text-xs text-amber-900 leading-relaxed">
              Statutory 30-day period expired. You can review and submit your prepared First Appeal under Section 19(1) of RTI Act 2005.
            </p>
          </div>
          {onReviewAppeal && (
            <button
              onClick={() => onReviewAppeal(request)}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm px-5 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors flex-shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>{getTranslation(lang, 'reviewFirstAppeal')}</span>
            </button>
          )}
        </div>
      )}

      {/* Application Status Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-4">
        <h3 className="text-base font-bold text-slate-900 uppercase tracking-wider">Application Timeline &amp; Status</h3>
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="bg-slate-100 border border-slate-300 text-slate-800 px-2.5 py-1 rounded font-mono font-semibold">
            {request.applicationNumber || request.referenceNumber}
          </span>
          {request.payment?.status === 'SUCCESS' && (
            <span className="bg-emerald-100 border border-emerald-300 text-emerald-800 px-2.5 py-1 rounded font-semibold">
              ₹10 Paid (Central Fee)
            </span>
          )}
          {request.firstAppeal?.appealNumber && (
            <span className="bg-blue-100 border border-blue-300 text-blue-900 px-2.5 py-1 rounded font-mono font-semibold">
              Appeal: {request.firstAppeal.appealNumber}
            </span>
          )}
        </div>
      </div>

      {/* Application Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
        <div>
          <span className="block text-xs font-semibold text-slate-500 uppercase mb-0.5">Central Public Authority</span>
          <span className="font-bold text-slate-900">{request.department}</span>
        </div>
        <div>
          <span className="block text-xs font-semibold text-slate-500 uppercase mb-0.5">Target Officer</span>
          <span className="font-medium text-slate-900">{request.authority}</span>
        </div>
        <div className="col-span-1 sm:col-span-2">
          <span className="block text-xs font-semibold text-slate-500 uppercase mb-0.5">RTI Information Requirement</span>
          <span className="font-medium text-slate-900 leading-relaxed">{request.title}</span>
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-0 mt-2">
        <p className="text-xs font-semibold text-slate-500 uppercase mb-3">Timeline</p>
        <div className="relative">
          <div className="absolute left-3.5 top-3 bottom-3 w-px bg-slate-200" aria-hidden />

          <div className="space-y-0">
            {stagesToDisplay.map((stage, idx) => {
              const isCompleted = completedKeys.has(stage.key);
              const isCurrent = !isCompleted && stagesToDisplay.slice(0, idx).every(s => completedKeys.has(s.key));
              const timelineEntry = (request.timeline || []).find(t => t.event === stage.key);
              const isPending = !isCompleted && !isCurrent;

              return (
                <div key={stage.key} className="flex gap-4 items-start pb-6 last:pb-0">
                  <div className="flex-shrink-0 w-7 flex items-center justify-center z-10">
                    {isCompleted ? (
                      <CheckCircle2 className="w-7 h-7 text-emerald-700 bg-white" />
                    ) : isCurrent ? (
                      <div className="w-7 h-7 rounded-full border-2 border-amber-600 bg-amber-50 flex items-center justify-center">
                        <div className="w-2.5 h-2.5 bg-amber-600 rounded-full" />
                      </div>
                    ) : (
                      <Circle className="w-7 h-7 text-slate-300 bg-white" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-base font-semibold ${isCompleted ? 'text-slate-900' : isCurrent ? 'text-amber-900' : 'text-slate-400'}`}>
                        {stage.label}
                      </span>
                      {isCurrent && (
                        <span className="text-xs bg-amber-100 border border-amber-300 text-amber-800 px-2 py-0.5 rounded font-bold">
                          {getTranslation(lang, 'currentStatus')}
                        </span>
                      )}
                    </div>

                    {timelineEntry?.timestamp && (
                      <p className="text-sm text-slate-500 mt-0.5">
                        {new Date(timelineEntry.timestamp).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'long', year: 'numeric'
                        })}
                      </p>
                    )}

                    {(isCurrent || isCompleted) && (
                      <p className="text-sm text-slate-700 mt-1 leading-relaxed max-w-md">
                        {timelineEntry?.description || stage.description}
                      </p>
                    )}

                    {isPending && (
                      <p className="text-sm text-slate-400 mt-0.5">Pending</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SEARCH BAR + TRACKING ────────────────────────────────────────────────────

function TrackingSearch({ onFound }: { onFound: (r: RtiRequestItem) => void }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/rti/${encodeURIComponent(q)}`);
      const data = await res.json();
      if (res.ok && data.request) {
        onFound(data.request as RtiRequestItem);
      } else {
        setError('No Central RTI application found with that number. Please check and try again.');
      }
    } catch {
      setError('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-300 rounded-lg p-5 shadow-sm space-y-3">
      <div className="space-y-0.5">
        <h2 className="text-lg font-bold text-slate-900">Track Central RTI Application</h2>
        <p className="text-sm text-slate-600">Enter your application or reference number to check its timeline.</p>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
          placeholder="e.g. RTI-DEMO-2026-004821"
          className="flex-1 bg-slate-50 border border-slate-300 focus:border-amber-600 focus:bg-white rounded px-4 py-2.5 min-h-[44px] text-slate-900 text-base font-mono outline-none transition-all"
        />
        <button
          onClick={handleSearch}
          disabled={loading || !query.trim()}
          className="bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-semibold px-5 py-2.5 min-h-[44px] rounded transition-colors flex items-center gap-2 text-base"
        >
          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          <span className="hidden sm:inline">Search</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-800 bg-red-50 border border-red-300 rounded p-3 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

// ─── MAIN DASHBOARD ───────────────────────────────────────────────────────────

function MyApplicationsContent() {
  const searchParams = useSearchParams();
  const highlightRef = useRef<HTMLDivElement>(null);
  const { lang: preferredLang, t } = useLanguage();

  const [requests, setRequests] = useState<RtiRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<RtiRequestItem | null>(null);
  const [activeAppealApp, setActiveAppealApp] = useState<RtiRequestItem | null>(null);


  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/rti');
      const data = await res.json();
      if (res.ok && data.requests) {
        setRequests(data.requests);
      }
    } catch (err) {
      console.warn('Fetch requests error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    const highlight = searchParams.get('highlight');
    if (highlight && requests.length > 0) {
      const found = requests.find(r => r.applicationNumber === highlight || r.referenceNumber === highlight);
      if (found && found._id) {
        setExpandedId(found._id);
        setTimeout(() => {
          highlightRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300);
      }
    }
  }, [searchParams, requests]);

  const handleDownloadPdf = async (req: RtiRequestItem) => {
    try {
      const res = await fetch('/api/rti/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referenceNumber: req.referenceNumber || req.applicationNumber || 'RTI-DEMO-2026-000123',
          authority: req.authority,
          department: req.department,
          applicantName: 'Rajesh Kumar (Demo Citizen)',
          applicantAddress: '123 Demo Colony, New Delhi',
          questions: req.questions
        })
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${req.referenceNumber || req.applicationNumber || 'RTI-DEMO'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      alert('Failed to download PDF.');
    }
  };

  const toggleExpand = (id: string | undefined) => {
    if (!id) return;
    setExpandedId(prev => (prev === id ? null : id));
  };

  const overdueApp = requests.find(r => r.status === 'RESPONSE_OVERDUE' || r.firstAppeal?.status === 'PREPARED');

  return (
    <div className="space-y-6 font-normal text-slate-900">

      {/* OVERDUE FIRST APPEAL BANNER */}
      {overdueApp && (
        <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-5 sm:p-6 shadow-sm space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-amber-100 border border-amber-300 text-amber-900 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <AlertTriangle className="w-6 h-6 text-amber-700" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-extrabold text-amber-950">
                  {getTranslation(preferredLang, 'firstAppealNotice')}
                </h2>
                <p className="text-sm text-slate-800 leading-relaxed">
                  Application <strong>{overdueApp.applicationNumber || overdueApp.referenceNumber}</strong> ({overdueApp.department}) was submitted over 30 days ago with no response recorded.
                </p>
              </div>
            </div>

            <button
              onClick={() => setActiveAppealApp(overdueApp)}
              className="bg-amber-700 hover:bg-amber-800 text-white font-bold px-5 py-2.5 rounded-lg text-sm transition-colors flex items-center gap-2 flex-shrink-0 shadow-sm"
            >
              <Send className="w-4 h-4" />
              <span>{getTranslation(preferredLang, 'reviewFirstAppeal')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Header */}
          <div className="bg-white border border-slate-300 rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
                {getTranslation(preferredLang, 'myApplications')}
              </h1>
              <p className="text-slate-700 text-base sm:text-lg">
                Track your submitted Central RTI applications, 30-day response deadlines, and First Appeals.
              </p>
            </div>
            <Link
              href="/rti/new"
              className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-6 py-3 min-h-[44px] rounded transition-colors flex items-center justify-center gap-2 text-base shadow-sm self-start sm:self-center"
            >
              <Plus className="w-5 h-5" />
              <span>{getTranslation(preferredLang, 'fileRti')}</span>
            </Link>
          </div>

          {/* Search/Tracking box */}
          <TrackingSearch onFound={(r) => { setSearchResult(r); }} />



      {/* Search result */}
      {searchResult && (
        <div className="bg-white border-2 border-amber-400 rounded-lg p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-bold text-amber-800 uppercase">Search Result</span>
              <h3 className="text-lg font-bold text-slate-900">{searchResult.title}</h3>
            </div>
            <button onClick={() => setSearchResult(null)} className="text-slate-500 hover:text-slate-900 p-1">
              <X className="w-5 h-5" />
            </button>
          </div>
          <ApplicationTimeline request={searchResult} onReviewAppeal={(app) => setActiveAppealApp(app)} lang={preferredLang} />
        </div>
      )}

      {/* Application List */}
      {loading ? (
        <div className="py-12 text-center text-slate-700 text-base flex items-center justify-center gap-2">
          <RefreshCw className="w-5 h-5 animate-spin text-amber-700" />
          <span>Loading application list...</span>
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-white border border-slate-300 rounded-lg p-10 text-center space-y-4 shadow-sm">
          <FileText className="w-12 h-12 text-slate-400 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">No applications submitted yet</h2>
          <p className="text-slate-700 text-base max-w-md mx-auto">
            You haven't submitted any RTI applications. Prepare your first Central RTI application to get started.
          </p>
          <Link
            href="/rti/new"
            className="inline-flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold px-6 py-3 min-h-[44px] rounded text-base transition-colors"
          >
            <span>{getTranslation(preferredLang, 'fileRti')}</span>
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-slate-300 rounded-lg overflow-hidden shadow-sm divide-y divide-slate-200">

          <div className="hidden sm:grid grid-cols-12 gap-4 px-6 py-3 bg-slate-100 font-bold text-sm text-slate-800 uppercase tracking-wider">
            <div className="col-span-6">Application Details</div>
            <div className="col-span-3">Central Department</div>
            <div className="col-span-3 text-right">Actions</div>
          </div>

          {requests.map((req) => {
            const isExpanded = expandedId === req._id;
            const isHighlighted = searchParams.get('highlight') === (req.applicationNumber || req.referenceNumber);
            const isAppOverdue = req.status === 'RESPONSE_OVERDUE' || req.firstAppeal?.status === 'PREPARED';

            const specialStatus = evaluateSpecialAppealStatus(req);
            const isSpecial = specialStatus.isSpecial;

            return (
              <div
                key={req._id}
                ref={isHighlighted ? highlightRef : null}
                className={`transition-colors ${isHighlighted ? 'bg-amber-50' : 'hover:bg-slate-50'}`}
              >
                <div className="p-5 sm:px-6 sm:py-5 space-y-3 sm:space-y-0 sm:grid sm:grid-cols-12 sm:gap-4 sm:items-center">

                  <div className="sm:col-span-6 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Classification Badge */}
                      {isSpecial ? (
                        <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-600 to-orange-600 text-white font-extrabold text-xs px-2.5 py-1 rounded-md tracking-wide shadow-sm">
                          <Flame className="w-3.5 h-3.5 fill-white" />
                          <span>{specialStatus.badgeLabel}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-300 font-semibold text-xs px-2.5 py-1 rounded-md">
                          <span>Regular RTI</span>
                        </span>
                      )}

                      <span className={`text-xs font-semibold px-2.5 py-1 rounded border ${
                        isAppOverdue
                          ? 'bg-amber-100 text-amber-950 border-amber-300'
                          : req.firstAppeal?.status === 'SUBMITTED'
                          ? 'bg-blue-100 text-blue-950 border-blue-300'
                          : 'bg-emerald-100 text-emerald-950 border-emerald-300'
                      }`}>
                        {isAppOverdue
                          ? getTranslation(preferredLang, 'responseOverdue')
                          : req.firstAppeal?.status === 'SUBMITTED'
                          ? getTranslation(preferredLang, 'firstAppealSubmitted')
                          : req.status || getTranslation(preferredLang, 'appSubmitted')}
                      </span>

                      {(req.applicationNumber || req.referenceNumber) && (
                        <span className="text-sm font-mono font-bold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-300">
                          {req.applicationNumber || req.referenceNumber}
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-slate-900 text-lg leading-snug">{req.title}</h3>

                    {/* Plain language explanation for Database Match / Frequently Asked */}
                    {isSpecial && (
                      <p className="text-xs text-amber-950 bg-amber-50 border border-amber-300 rounded px-2.5 py-1.5 flex items-start gap-1.5 font-medium leading-relaxed">
                        <Info className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                        <span>{specialStatus.explanation}</span>
                      </p>
                    )}

                    <p className="text-sm text-slate-600 flex items-center gap-1">
                      <Clock className="w-4 h-4 text-slate-500" />
                      <span>Submitted {new Date(req.createdAt).toLocaleDateString('en-IN')}</span>
                    </p>
                  </div>

                  <div className="sm:col-span-3 text-base text-slate-800 space-y-1">
                    <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <Building className="w-4 h-4 text-slate-600 flex-shrink-0" />
                      <span>{req.department}</span>
                    </div>
                    <div className="text-slate-500 text-xs flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
                      <span>Central Public Authority</span>
                    </div>
                    {/* 7-Day Appeal Status Banner */}
                    {isSpecial && (
                      <div className="pt-1">
                        {specialStatus.appealAvailable ? (
                          <span className="inline-block text-[11px] font-extrabold text-emerald-900 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded">
                            First Appeal available ({specialStatus.daysRemaining} days remaining)
                          </span>
                        ) : (
                          <span className="inline-block text-[11px] font-bold text-slate-600 bg-slate-100 border border-slate-300 px-2 py-0.5 rounded">
                            First Appeal window closed.
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="sm:col-span-3 flex sm:justify-end items-center gap-2 flex-wrap">
                    {/* APPEAL BUTTON LOGIC */}
                    {isSpecial ? (
                      specialStatus.appealAvailable ? (
                        <button
                          onClick={() => setActiveAppealApp(req)}
                          className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-2 min-h-[40px] rounded text-xs font-bold transition-colors flex items-center gap-1 shadow-sm"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>File First Appeal</span>
                        </button>
                      ) : (
                        <button
                          disabled
                          className="bg-slate-200 text-slate-400 px-3 py-2 min-h-[40px] rounded text-xs font-bold cursor-not-allowed flex items-center gap-1"
                        >
                          <span>Appeal Closed</span>
                        </button>
                      )
                    ) : (
                      isAppOverdue && (
                        <button
                          onClick={() => setActiveAppealApp(req)}
                          className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-2 min-h-[40px] rounded text-xs font-bold transition-colors flex items-center gap-1"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Appeal</span>
                        </button>
                      )
                    )}

                    <button
                      onClick={() => toggleExpand(req._id)}
                      className="bg-white border border-amber-300 hover:bg-amber-50 text-amber-900 px-3 py-2 min-h-[40px] rounded text-sm font-semibold transition-colors flex items-center gap-1.5"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      <span>Timeline</span>
                    </button>
                    <button
                      onClick={() => handleDownloadPdf(req)}
                      className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-2 min-h-[40px] rounded text-sm font-semibold transition-colors flex items-center gap-1.5"
                    >
                      <Download className="w-4 h-4 text-amber-400" />
                      <span>PDF</span>
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-amber-200 bg-slate-50 px-6 pb-6">
                    <ApplicationTimeline request={req} onReviewAppeal={(app) => setActiveAppealApp(app)} lang={preferredLang} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}


      {/* FIRST APPEAL REVIEW MODAL */}
      {activeAppealApp && (
        <FirstAppealModal
          app={activeAppealApp}
          isOpen={!!activeAppealApp}
          onClose={() => setActiveAppealApp(null)}
          onSuccess={(updated) => {
            setRequests(prev => prev.map(r => r._id === updated._id || r.applicationNumber === updated.applicationNumber ? updated : r));
          }}
        />
      )}

    </div>
  );
}

export default function MyApplicationsPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-slate-700 text-base font-normal">Loading applications...</div>}>
      <MyApplicationsContent />
    </Suspense>
  );
}
