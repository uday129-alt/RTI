'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Search, ExternalLink, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

interface PublicSourceResult {
  sourceName: string;
  department: string;
  topics: string[];
  description: string;
  officialUrl: string;
  matchReason: string;
}

function SearchPageContent() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [sources, setSources] = useState<PublicSourceResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const qParam = searchParams.get('q') || searchParams.get('query');
    if (qParam) {
      setQuery(qParam);
      executeSearch(qParam);
    }
  }, [searchParams]);

  const executeSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Search failed');
      setSources(data.sources || []);
      setSearched(true);
    } catch (err: any) {
      setError(err.message || 'Unable to complete search. You can still continue to filing an RTI.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(query);
  };

  return (
    <div className="space-y-8 font-normal text-slate-900">

      {/* Header */}
      <div className="bg-white border border-slate-300 rounded-xl px-8 lg:px-12 py-10 space-y-3 shadow-sm">
        <div className="inline-flex items-center gap-1.5 bg-slate-900 text-white px-3.5 py-1.5 rounded text-sm font-semibold">
          <Search className="w-4 h-4 text-amber-400" />
          <span>{t('searchBeforeFilingBadge')}</span>
        </div>
        <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
          {t('searchPageTitle')}
        </h1>
        <p className="text-slate-700 text-base lg:text-lg max-w-3xl">
          {t('searchPageDesc')}
        </p>
      </div>

      {/* Search Input */}
      <div className="bg-white border border-slate-300 rounded-xl px-8 lg:px-12 py-10 space-y-5 shadow-sm">
        <form onSubmit={handleSearchSubmit} className="space-y-5">
          <label className="block text-base font-semibold text-slate-800">
            {t('whatInfoLookingFor')}
          </label>

          <div className="flex flex-col lg:flex-row gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Village road repair order, EPF passbook balance, Ration card quota"
              className="flex-1 bg-slate-50 border border-slate-300 focus:border-amber-600 focus:bg-white rounded-lg px-5 py-3.5 min-h-[52px] text-slate-900 text-base lg:text-lg outline-none transition-all"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold px-8 py-3.5 min-h-[52px] rounded-lg transition-colors text-base lg:text-lg flex items-center justify-center gap-2 flex-shrink-0"
            >
              {loading ? (
                <span>{t('searching')}</span>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  <span>{t('searchGovtWebsites')}</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
            <span className="font-semibold text-slate-800">{t('sampleSearches')}</span>
            {[
              'Status of road repair work in my village',
              'EPF provident fund passbook balance',
              'Ration card monthly grain quota list',
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => { setQuery(sample); executeSearch(sample); }}
                className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 px-3 py-1.5 rounded transition-colors min-h-[36px] flex items-center text-sm"
              >
                {sample}
              </button>
            ))}
          </div>

          <p className="text-sm text-slate-500 italic">
            {t('mockDataDisclaimer')}
          </p>
        </form>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-300 rounded-lg p-4 text-red-950 text-base flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-700" />
          <div>{error}</div>
        </div>
      )}

      {/* Results */}
      {searched && (
        <div className="space-y-5">
          <div className="border-b border-slate-300 pb-3">
            <h2 className="text-2xl lg:text-3xl font-bold text-slate-900">
              {t('officialGovtWebsites')} ({sources.length} {t('sourcesFound')})
            </h2>
            <p className="text-base text-slate-700 mt-1">{t('thesePortalsMay')}</p>
          </div>

          <div className="space-y-5">
            {sources.map((src, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-300 rounded-xl px-8 lg:px-10 py-7 space-y-4 shadow-sm hover:border-slate-400 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <span className="text-sm font-semibold text-slate-800 bg-slate-100 border border-slate-300 px-3 py-1 rounded inline-block mb-2">
                      {src.department}
                    </span>
                    <h3 className="text-xl lg:text-2xl font-bold text-slate-900">{src.sourceName}</h3>
                  </div>

                  <a
                    href={src.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 px-5 py-3 min-h-[44px] rounded-lg text-base font-semibold transition-colors self-start lg:self-center flex-shrink-0"
                  >
                    <span>{t('visitOfficialWebsite')}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                <div className="space-y-3 text-base text-slate-800">
                  <div>
                    <strong className="text-slate-900 font-semibold">{t('informationAvailable')} </strong>
                    {src.description}
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-base text-slate-900 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-semibold text-slate-900">{t('whyThisMayAnswer')} </strong>
                      {src.matchReason}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Didn't find CTA */}
          <div className="bg-slate-900 text-white rounded-xl px-8 lg:px-12 py-10 flex flex-col lg:flex-row items-center justify-between gap-5 shadow-sm">
            <div className="space-y-2 text-center lg:text-left">
              <h3 className="text-xl lg:text-2xl font-bold text-white">{t('didntFindWhat')}</h3>
              <p className="text-slate-300 text-base lg:text-lg">{t('ifInfoNotPublished')}</p>
            </div>

            <Link
              href={`/rti/new?query=${encodeURIComponent(query)}`}
              className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-8 py-4 min-h-[52px] rounded-lg text-base lg:text-lg transition-colors flex items-center justify-center gap-2 flex-shrink-0"
            >
              <span>{t('startFilingRti')}</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-slate-700 text-base">Loading Search...</div>}>
      <SearchPageContent />
    </Suspense>
  );
}
