'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, FileText } from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '@/lib/LanguageContext';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <header className="bg-[#0f2942] text-white border-b border-slate-700 sticky top-0 z-50 shadow-sm font-normal">
      {/* Wider desktop container */}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-3.5 flex items-center gap-6 lg:gap-8">

        {/* LEFT: Branding — fixed min-width so nav never collides */}
        <Link href="/" className="flex items-center gap-3 group flex-shrink-0 min-w-0">
          <div className="h-10 w-[38px] flex items-center justify-center flex-shrink-0 bg-white p-1 rounded border border-slate-600 shadow-sm">
            <img src="/rti-icon.svg" alt="Right to Information Logo" className="h-full w-auto object-contain" />
          </div>
          <div className="min-w-0">
            <span className="font-extrabold text-xl tracking-tight text-white block leading-tight">
              RTI Citizen
            </span>
            <span className="text-xs text-slate-300 font-normal block leading-tight max-w-[180px] lg:max-w-none">
              {t('appTagline')}
            </span>
          </div>
        </Link>

        {/* CENTER: Desktop navigation — flex-1 so it expands naturally */}
        <nav className="hidden lg:flex items-center gap-1 font-normal text-base text-slate-200 flex-1">
          <Link
            href="/"
            className="px-4 py-2 min-h-[44px] flex items-center rounded hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap"
          >
            {t('home')}
          </Link>

          <Link
            href="/how-it-works"
            className="px-4 py-2 min-h-[44px] flex items-center rounded hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap"
          >
            {t('howItWorks')}
          </Link>


          <Link
            href="/search"
            className="px-4 py-2 min-h-[44px] flex items-center rounded hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap"
          >
            {t('searchBeforeFiling')}
          </Link>

          <Link
            href="/dashboard"
            className="px-4 py-2 min-h-[44px] flex items-center rounded hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap"
          >
            {t('myApplications')}
          </Link>

          <Link
            href="/help"
            className="px-4 py-2 min-h-[44px] flex items-center rounded hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap"
          >
            {t('help')}
          </Link>
        </nav>

        {/* RIGHT: Language + CTA */}
        <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
          <LanguageSelector />

          <Link
            href="/rti/new"
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-base px-5 py-2.5 min-h-[44px] rounded shadow-sm transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            <FileText className="w-5 h-5" />
            <span>{t('fileRti')}</span>
          </Link>
        </div>

        {/* MOBILE TOGGLE */}
        <div className="flex items-center gap-2 lg:hidden ml-auto">
          <Link
            href="/rti/new"
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm px-3.5 py-2 min-h-[44px] flex items-center justify-center rounded shadow-sm sm:hidden"
          >
            {t('fileRti')}
          </Link>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2.5 text-slate-200 hover:text-white hover:bg-slate-800 rounded focus:outline-none min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-700 bg-[#0b1e31] px-4 pt-3 pb-4 space-y-2 text-base">
          <Link href="/" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded text-slate-200 hover:bg-slate-800 hover:text-white">{t('home')}</Link>
          <Link href="/how-it-works" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded text-slate-200 hover:bg-slate-800 hover:text-white">{t('howItWorks')}</Link>
          <Link href="/search" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded text-slate-200 hover:bg-slate-800 hover:text-white">{t('searchBeforeFiling')}</Link>
          <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded text-slate-200 hover:bg-slate-800 hover:text-white">{t('myApplications')}</Link>
          <Link href="/help" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded text-slate-200 hover:bg-slate-800 hover:text-white">{t('help')}</Link>

          <div className="pt-2 border-t border-slate-700 space-y-2">
            <LanguageSelector />
            <Link
              href="/rti/new"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold text-center py-3 min-h-[44px] rounded block text-base"
            >
              {t('fileRti')}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
