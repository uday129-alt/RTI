'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, FileText, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

export default function Homepage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const { t } = useLanguage();

  const handleHomeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div className="space-y-8 lg:space-y-10 font-normal text-slate-900">

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section className="bg-white border border-slate-300 rounded-xl px-8 lg:px-16 py-14 lg:py-20 text-center space-y-7 shadow-sm">

        <div className="inline-flex items-center gap-2 bg-slate-100 border border-slate-300 text-slate-700 px-4 py-1.5 rounded text-sm font-semibold uppercase tracking-wider">
          <span>{t('heroPortalBadge')}</span>
        </div>

        <h1 className="text-4xl lg:text-5xl xl:text-6xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
          {t('heroTitle')}
        </h1>

        <p className="text-lg lg:text-xl text-slate-700 max-w-2xl mx-auto font-normal leading-relaxed">
          {t('heroDesc')}
        </p>

        {/* Journey Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-bold text-slate-800">
          <span className="bg-slate-100 border border-slate-300 px-4 py-2 rounded">{t('stepUnderstand')}</span>
          <span className="text-slate-400">&rarr;</span>
          <span className="bg-slate-100 border border-slate-300 px-4 py-2 rounded">{t('stepSearch')}</span>
          <span className="text-slate-400">&rarr;</span>
          <span className="bg-slate-100 border border-slate-300 px-4 py-2 rounded">{t('stepPrepare')}</span>
          <span className="text-slate-400">&rarr;</span>
          <span className="bg-slate-100 border border-slate-300 px-4 py-2 rounded">{t('stepSubmit')}</span>
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/rti/new"
            className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 text-white font-semibold px-10 py-4 min-h-[52px] rounded shadow-sm transition-colors text-lg flex items-center justify-center gap-2"
          >
            <FileText className="w-5 h-5" />
            <span>{t('startFilingRti')}</span>
          </Link>

          <Link
            href="/search"
            className="w-full sm:w-auto bg-slate-800 hover:bg-slate-900 text-white font-semibold px-9 py-4 min-h-[52px] rounded shadow-sm transition-colors text-lg flex items-center justify-center gap-2"
          >
            <Search className="w-5 h-5" />
            <span>{t('searchBeforeFiling')}</span>
          </Link>
        </div>

        <p className="text-sm text-slate-500 italic">
          {t('prototypeDisclaimer')}
        </p>
      </section>

      {/* ── HOW THE JOURNEY WORKS ────────────────────────────────────────── */}
      <section className="bg-white border border-slate-300 rounded-xl px-8 lg:px-12 py-10 lg:py-12 space-y-7 shadow-sm">
        <div className="space-y-1 border-b border-slate-200 pb-4">
          <h2 className="text-2xl lg:text-3xl font-bold text-slate-900">{t('howJourneyWorks')}</h2>
          <p className="text-slate-600 text-base lg:text-lg">{t('fourStepsDesc')}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {[
            { num: 1, label: t('stepUnderstand'), desc: t('step1HomeDesc') },
            { num: 2, label: t('stepSearch'), desc: t('step2HomeDesc') },
            { num: 3, label: t('stepPrepare'), desc: t('step3HomeDesc') },
            { num: 4, label: t('stepSubmit'), desc: t('step4HomeDesc') },
          ].map(({ num, label, desc }) => (
            <div key={num} className="border border-slate-200 rounded-lg p-5 space-y-3 bg-slate-50">
              <div className="w-10 h-10 rounded-lg bg-slate-900 text-amber-400 font-extrabold text-base flex items-center justify-center">
                {num}
              </div>
              <h3 className="font-bold text-slate-900 text-lg">{label}</h3>
              <p className="text-base text-slate-700 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── WHY EASIER ───────────────────────────────────────────────────── */}
      <section className="bg-white border border-slate-300 rounded-xl px-8 lg:px-12 py-10 lg:py-12 space-y-6 shadow-sm">
        <h2 className="text-2xl lg:text-3xl font-bold text-slate-900">{t('whyEasier')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-base text-slate-800">
          {[
            { title: t('plainLanguageQuestions'), desc: t('plainLanguageDesc') },
            { title: t('stepByStepFiling'), desc: t('stepByStepDesc') },
            { title: t('searchBeforeFilingFeature'), desc: t('searchBeforeFilingFeatureDesc') },
            { title: t('clearNextSteps'), desc: t('clearNextStepsDesc') },
          ].map(({ title, desc }) => (
            <div key={title} className="flex items-start gap-4 p-5 bg-slate-50 border border-slate-200 rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold text-slate-900 mb-1">{title}</strong>
                <span className="text-slate-600">{desc}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── HELP CTA ─────────────────────────────────────────────────────── */}
      <section className="bg-slate-900 text-white rounded-xl px-8 lg:px-12 py-10 lg:py-12 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-sm">
        <div className="space-y-2 text-center sm:text-left">
          <h3 className="text-xl lg:text-2xl font-bold text-white">{t('haveQuestionsAboutRti')}</h3>
          <p className="text-slate-300 text-base lg:text-lg">{t('haveQuestionsDesc')}</p>
        </div>

        <Link
          href="/help"
          className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-base px-7 py-3.5 min-h-[48px] rounded transition-colors flex-shrink-0 flex items-center justify-center"
        >
          {t('viewHelpFaq')}
        </Link>
      </section>

      {/* ── DEMO MODE NOTICE ─────────────────────────────────────────────── */}
      <section className="bg-slate-200 border border-slate-300 rounded-lg px-5 py-4 text-base text-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div>
          <strong>{t('demoModeLoaded')}</strong>{' '}
          <code className="bg-slate-100 px-2 py-0.5 rounded text-slate-900 font-mono">demo@rtisaathi.in</code>
        </div>
        <Link href="/dashboard" className="text-slate-900 font-bold hover:underline">
          {t('viewMyApplications')}
        </Link>
      </section>

    </div>
  );
}
