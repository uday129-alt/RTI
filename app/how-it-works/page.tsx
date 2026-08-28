'use client';

import Link from 'next/link';
import { ArrowRight, HelpCircle } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

export default function HowItWorksPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-8 font-normal text-slate-900">
      
      {/* Header */}
      <div className="bg-white border border-slate-300 rounded-xl px-8 lg:px-12 py-10 space-y-3 shadow-sm">
        <div className="inline-flex items-center gap-1.5 bg-slate-900 text-white text-sm font-semibold px-3.5 py-1.5 rounded">
          <HelpCircle className="w-4 h-4 text-amber-400" />
          <span>{t('citizenGuide')}</span>
        </div>

        <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
          {t('howItWorksTitle')}
        </h1>

        <p className="text-slate-700 text-base lg:text-lg leading-relaxed max-w-3xl">
          {t('howItWorksDesc')}
        </p>
      </div>

      {/* 4 Steps List */}
      <div className="space-y-5">
        
        {/* Step 1 */}
        <div className="bg-white border border-slate-300 rounded-xl px-8 lg:px-12 py-8 flex flex-col sm:flex-row items-start gap-6 shadow-sm">
          <div className="w-12 h-12 rounded-lg bg-slate-900 text-amber-400 font-extrabold text-xl flex items-center justify-center flex-shrink-0">
            1
          </div>
          <div className="space-y-2">
            <h2 className="text-xl lg:text-2xl font-bold text-slate-900">{t('step1Title')}</h2>
            <p className="text-slate-800 text-base lg:text-lg leading-relaxed">
              {t('step1Desc')}
            </p>
          </div>
        </div>

        {/* Step 2 */}
        <div className="bg-white border border-slate-300 rounded-xl px-8 lg:px-12 py-8 flex flex-col sm:flex-row items-start gap-6 shadow-sm">
          <div className="w-12 h-12 rounded-lg bg-slate-900 text-amber-400 font-extrabold text-xl flex items-center justify-center flex-shrink-0">
            2
          </div>
          <div className="space-y-2">
            <h2 className="text-xl lg:text-2xl font-bold text-slate-900">{t('step2Title')}</h2>
            <p className="text-slate-800 text-base lg:text-lg leading-relaxed">
              {t('step2Desc')}
            </p>
          </div>
        </div>

        {/* Step 3 */}
        <div className="bg-white border border-slate-300 rounded-xl px-8 lg:px-12 py-8 flex flex-col sm:flex-row items-start gap-6 shadow-sm">
          <div className="w-12 h-12 rounded-lg bg-slate-900 text-amber-400 font-extrabold text-xl flex items-center justify-center flex-shrink-0">
            3
          </div>
          <div className="space-y-2">
            <h2 className="text-xl lg:text-2xl font-bold text-slate-900">{t('step3Title')}</h2>
            <p className="text-slate-800 text-base lg:text-lg leading-relaxed">
              {t('step3Desc')}
            </p>
          </div>
        </div>

        {/* Step 4 */}
        <div className="bg-white border border-slate-300 rounded-xl px-8 lg:px-12 py-8 flex flex-col sm:flex-row items-start gap-6 shadow-sm">
          <div className="w-12 h-12 rounded-lg bg-slate-900 text-amber-400 font-extrabold text-xl flex items-center justify-center flex-shrink-0">
            4
          </div>
          <div className="space-y-2">
            <h2 className="text-xl lg:text-2xl font-bold text-slate-900">{t('step4Title')}</h2>
            <p className="text-slate-800 text-base lg:text-lg leading-relaxed">
              {t('step4Desc')}
            </p>
          </div>
        </div>

      </div>

      {/* CTA Box */}
      <div className="bg-white border border-slate-300 rounded-xl px-8 lg:px-12 py-10 text-center space-y-5 shadow-sm">
        <h3 className="text-xl lg:text-2xl font-bold text-slate-900">{t('startYourJourney')}</h3>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/search"
            className="w-full sm:w-auto bg-slate-800 hover:bg-slate-900 text-white font-semibold px-7 py-3.5 min-h-[48px] rounded-lg text-base transition-colors flex items-center justify-center"
          >
            {t('searchPublicInformation')}
          </Link>
          <Link
            href="/rti/new"
            className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 text-white font-semibold px-8 py-3.5 min-h-[48px] rounded-lg text-base lg:text-lg transition-colors flex items-center justify-center gap-2"
          >
            <span>{t('startFilingRti')}</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>

    </div>
  );
}
