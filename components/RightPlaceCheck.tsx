'use client';

import { CheckCircle2, AlertTriangle, ShieldCheck, ArrowLeft, RefreshCw } from 'lucide-react';

interface RightPlaceCheckProps {
  originalQuery: string;
  selectedDepartment: string;
  governmentLevel: 'CENTRAL' | 'STATE' | 'LOCAL' | 'UNCLEAR';
  onFixAuthority?: () => void;
  onRecheckQuery?: () => void;
}

export default function RightPlaceCheck({
  originalQuery,
  selectedDepartment,
  governmentLevel,
  onFixAuthority,
  onRecheckQuery
}: RightPlaceCheckProps) {
  const isCentral = governmentLevel === 'CENTRAL';
  const isStateOrLocal = governmentLevel === 'STATE' || governmentLevel === 'LOCAL';

  return (
    <div className="bg-slate-50 border border-slate-300 rounded-xl p-5 sm:p-6 space-y-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-amber-700" />
          <h3 className="text-lg font-bold text-slate-900">Before You Pay — Right Place Check</h3>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-amber-100 text-amber-900 border border-amber-300">
          SAFETY VERIFICATION
        </span>
      </div>

      <div className="space-y-2 text-sm">
        <div className="bg-white p-3 rounded border border-slate-200 flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase block">Your Information Requirement</span>
            <p className="text-slate-900 font-medium italic mt-0.5">"{originalQuery}"</p>
          </div>
          {onRecheckQuery && (
            <button
              onClick={onRecheckQuery}
              className="text-xs text-amber-800 font-semibold hover:underline flex items-center gap-1 flex-shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          )}
        </div>

        <div className="bg-white p-3 rounded border border-slate-200 flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase block">Selected Authority</span>
            <p className="text-slate-900 font-bold mt-0.5">{selectedDepartment}</p>
            <p className="text-xs text-emerald-800 font-medium">Central Public Authority (Central Government)</p>
          </div>
          {onFixAuthority && (
            <button
              onClick={onFixAuthority}
              className="text-xs text-amber-800 font-semibold hover:underline flex items-center gap-1 flex-shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Change</span>
            </button>
          )}
        </div>
      </div>

      {/* VERIFICATION CHECKLIST RESULT */}
      {!isStateOrLocal ? (
        <div className="bg-emerald-50 border border-emerald-300 rounded-lg p-4 space-y-2 text-sm text-emerald-950">
          <div className="font-bold text-emerald-900 text-base flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0" />
            <span>✓ Verified: Ready for Central RTI Payment</span>
          </div>

          <ul className="space-y-1.5 pl-7 list-none text-slate-800 text-sm">
            <li className="flex items-center gap-2">
              <span className="text-emerald-700 font-bold">✓</span>
              <span>Question requirement understood</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-emerald-700 font-bold">✓</span>
              <span>Central Government matter identified</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-emerald-700 font-bold">✓</span>
              <span>Selected authority matches Central RTI portal scope</span>
            </li>
          </ul>
        </div>
      ) : (
        <div className="bg-amber-50 border border-amber-300 rounded-lg p-4 space-y-3 text-sm text-amber-950">
          <div className="font-bold text-amber-900 text-base flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-700 flex-shrink-0" />
            <span>⚠ Please check this before paying</span>
          </div>
          <p className="text-slate-800 leading-relaxed">
            Your question appears to concern a <strong>State Government or local authority</strong>, but the selected target is a <strong>Central Government authority ({selectedDepartment})</strong>.
          </p>
          <p className="text-xs text-amber-900">
            Filing a State RTI on the Central portal may result in rejection without fee refund.
          </p>
          {onFixAuthority && (
            <button
              onClick={onFixAuthority}
              className="bg-amber-700 hover:bg-amber-800 text-white font-bold px-4 py-2 rounded text-sm flex items-center gap-2 transition-colors"
            >
              <span>Change Selected Authority</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
