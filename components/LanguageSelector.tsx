'use client';

import { useState, useEffect, useRef } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '@/lib/languages';
import { useLanguage } from '@/lib/LanguageContext';

export default function LanguageSelector() {
  const { lang, setLang } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on click-outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const activeLang = SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm px-3 py-2 rounded border border-slate-600 flex items-center gap-2 min-h-[40px] transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 whitespace-nowrap"
        aria-expanded={isOpen}
        aria-label="Select language"
      >
        <Globe className="w-4 h-4 text-amber-400 flex-shrink-0" />
        <span className="hidden xl:inline">{activeLang.nativeName} ({activeLang.name})</span>
        <span className="xl:hidden">{activeLang.nativeName}</span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
      </button>

      {isOpen && (
        <div className="origin-top-right absolute right-0 mt-1 w-60 rounded-lg shadow-xl bg-white border border-slate-200 z-50 py-1 max-h-80 overflow-y-auto">
          <div className="px-3 py-2 text-xs font-bold text-slate-500 uppercase tracking-wide border-b border-slate-100">
            Select Language — 13 Indian Languages
          </div>
          {SUPPORTED_LANGUAGES.map((language) => {
            const isSelected = language.code === lang;
            return (
              <button
                key={language.code}
                type="button"
                onClick={() => {
                  setLang(language.code);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 text-sm flex items-center justify-between hover:bg-amber-50 transition-colors ${
                  isSelected ? 'bg-amber-100 font-bold text-slate-900' : 'text-slate-700'
                }`}
              >
                <span>{language.nativeName}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-normal">{language.name}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-amber-700" />}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
