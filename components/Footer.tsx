'use client';

import Link from 'next/link';
import { useLanguage } from '@/lib/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#0f2942] text-slate-300 border-t border-slate-700 py-8 px-6 lg:px-10 text-sm font-normal mt-auto">
      <div className="max-w-[1400px] mx-auto space-y-6">

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          {/* Brand Info */}
          <div className="space-y-1 max-w-lg">
            <span className="text-white font-extrabold text-lg block">RTI Citizen</span>
            <p className="text-slate-300 text-sm leading-relaxed">
              {t('footerDesc')}
            </p>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-base font-normal text-slate-300">
            <Link href="/" className="hover:text-white transition-colors min-h-[44px] flex items-center">{t('home')}</Link>
            <Link href="/how-it-works" className="hover:text-white transition-colors min-h-[44px] flex items-center">{t('howItWorks')}</Link>
            <Link href="/search" className="hover:text-white transition-colors min-h-[44px] flex items-center">{t('searchBeforeFiling')}</Link>
            <Link href="/dashboard" className="hover:text-white transition-colors min-h-[44px] flex items-center">{t('myApplications')}</Link>
            <Link href="/help" className="hover:text-white transition-colors min-h-[44px] flex items-center">{t('helpFaq')}</Link>
          </div>
        </div>

        <hr className="border-slate-800" />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-sm text-slate-400">
          <p className="text-slate-400 flex-shrink-0">
            {t('builtFor')}
          </p>
        </div>

      </div>
    </footer>
  );
}
