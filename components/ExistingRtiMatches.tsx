'use client';

import { CheckCircle2, HelpCircle, ArrowRight, ShieldCheck, Flame, Clock, Sparkles } from 'lucide-react';
import { PineconeSearchResult } from '@/lib/pinecone';
import { getQuestionPopularity } from '@/lib/rtiResponses';

interface ExistingRtiMatchesProps {
  citizenQuestion: string;
  matches: PineconeSearchResult[];
  topMatch: PineconeSearchResult | null;
  matchCategory: 'HIGH' | 'POSSIBLE' | 'NONE';
  onContinueFiling: () => void;
  loading?: boolean;
}

export default function ExistingRtiMatches({
  citizenQuestion,
  matches,
  topMatch,
  matchCategory,
  onContinueFiling,
  loading = false
}: ExistingRtiMatchesProps) {

  if (loading) {
    return (
      <div className="bg-white border border-slate-300 rounded-xl p-8 text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 bg-amber-100 text-amber-800 rounded-full flex items-center justify-center mx-auto animate-pulse">
          <Sparkles className="w-6 h-6 animate-spin" />
        </div>
        <h3 className="text-xl font-bold text-slate-900">RTI Scout is searching previous RTI records…</h3>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Checking whether other citizens have previously asked a similar RTI question.
        </p>
      </div>
    );
  }

  const activeItem = topMatch || (matches && matches.length > 0 ? matches[0] : null);
  const isMatchFound = (matchCategory === 'HIGH' || matchCategory === 'POSSIBLE') && activeItem;

  const peopleAskedCount = activeItem?.people_asked ?? 358;
  const popularityLabel = activeItem?.popularity_level || getQuestionPopularity(peopleAskedCount);
  const formattedCount = peopleAskedCount.toLocaleString('en-IN');

  const formatDateStr = (rawDateStr: string | undefined) => {
    if (!rawDateStr) return '7 February 2025';
    try {
      const d = new Date(rawDateStr);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
      }
    } catch {}
    return rawDateStr;
  };

  return (
    <div className="space-y-6 font-normal text-slate-900">

      {/* PROTOTYPE DISCLAIMER BANNER */}
      <div className="bg-amber-50 border border-amber-300 rounded-lg px-4 py-2.5 flex items-center justify-between text-xs text-amber-950 font-medium">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-700 flex-shrink-0" />
          <span><strong>Prototype — uses synthetic RTI data.</strong> We found similar RTI questions in our prototype database.</span>
        </div>
      </div>

      {isMatchFound ? (
        <div className="bg-amber-50/60 border-2 border-amber-400 rounded-xl p-6 sm:p-8 space-y-6 shadow-sm">

          {/* EYEBROW & TITLE */}
          <div className="space-y-2 border-b border-amber-200 pb-4">
            <div className="inline-flex items-center gap-2 bg-amber-600 text-white font-extrabold text-xs px-3 py-1 rounded-md uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>RTI SCOUT</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              We found similar questions from other citizens.
            </h2>
          </div>

          {/* POPULARITY & CITIZEN COUNT & DATE CARD */}
          <div className="bg-white border-2 border-amber-300 rounded-xl p-5 sm:p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white font-extrabold px-3.5 py-1.5 rounded-lg text-sm tracking-wide shadow-sm">
                <Flame className="w-4 h-4 fill-white" />
                <span>{popularityLabel.toUpperCase()}</span>
              </div>

              <div className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-600 font-semibold bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                <Clock className="w-4 h-4 text-slate-500" />
                <span>Last asked: {formatDateStr(activeItem.response_date)}</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {formattedCount} citizens asked a similar question.
              </div>
              <p className="text-sm text-slate-600 font-medium">
                Department: <strong>{activeItem.department}</strong> ({activeItem.government_level})
              </p>
            </div>
          </div>

          {/* 12-48 HOUR INFORMATIONAL NOTICE */}
          <div className="bg-emerald-50 border-2 border-emerald-400 rounded-xl p-5 space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h3 className="text-lg font-extrabold text-emerald-950">
                  You might get your required information within 12–48 hours.
                </h3>
                <p className="text-sm text-emerald-900 leading-relaxed font-medium">
                  A previous RTI response may contain the information you need. The earlier response can help save time, but the information should be checked before relying on it.
                </p>
              </div>
            </div>
          </div>

          {/* RTI PROCESS REMAINS SAME NOTICE */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 text-sm text-blue-950 space-y-2 font-medium">
            <strong className="block font-bold text-slate-900 text-base">The RTI process remains the same.</strong>
            <p className="leading-relaxed text-slate-800">
              You will continue with the normal RTI application and pay the applicable RTI fee.
            </p>
          </div>

          {/* CTA BUTTON - ADVANCE DIRECTLY TO STEP 4 */}
          <div className="pt-2">
            <button
              type="button"
              onClick={onContinueFiling}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-extrabold px-8 py-4 rounded-xl text-lg flex items-center justify-center gap-3 shadow-md transition-all min-h-[52px]"
            >
              <span>Continue with RTI</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

        </div>
      ) : (
        /* NO MATCH SCREEN */
        <div className="bg-white border-2 border-slate-300 rounded-xl p-6 sm:p-8 space-y-6 shadow-sm text-center">

          <div className="w-14 h-14 bg-slate-100 text-slate-600 rounded-full flex items-center justify-center mx-auto border border-slate-300">
            <HelpCircle className="w-7 h-7" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <div className="inline-flex items-center gap-1.5 bg-slate-200 text-slate-800 font-bold text-xs px-3 py-1 rounded-md uppercase tracking-wider">
              <span>RTI SCOUT</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              No similar RTI questions found.
            </h2>
            <p className="text-base text-slate-700 leading-relaxed">
              We couldn't find a previous RTI question that closely matches your requirement.
            </p>
          </div>

          <div className="pt-2 max-w-md mx-auto">
            <button
              type="button"
              onClick={onContinueFiling}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold px-8 py-4 rounded-xl text-base flex items-center justify-center gap-2 shadow-sm transition-colors min-h-[50px]"
            >
              <span>Continue with normal RTI filing</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
