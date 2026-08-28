'use client';

import { useState } from 'react';
import Link from 'next/link';
import { HelpCircle, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

interface FaqItem {
  id: string;
  questionKey: string;
  answerKey: string;
  details?: string[];
}

// FAQ content stays in English (factual/legal content — translations in i18n can be added later)
const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-rti',
    questionKey: 'What is RTI?',
    answerKey: 'The Right to Information (RTI) Act is a law passed by the Parliament of India in 2005. It empowers Indian citizens to request information, records, documents, or data held by public authorities and government departments.'
  },
  {
    id: 'how-process-works',
    questionKey: 'How does the RTI process work?',
    answerKey: 'The RTI process involves four simple steps:',
    details: [
      '1. Identify the public authority (department) that holds the record.',
      '2. Draft clear questions requesting specific records, reports, or certified copies.',
      '3. Submit the application along with the statutory RTI fee (usually ₹10).',
      '4. The Public Information Officer (PIO) must respond within 30 days.'
    ]
  },
  {
    id: 'what-can-i-ask',
    questionKey: 'What can I ask for in an RTI?',
    answerKey: 'You can ask for certified copies of government records, work orders, tender contracts, financial expenditure details, attendance records, ration allocation lists, or inspection of public works.',
    details: [
      'Sanctioned fund amounts for village roads or schools',
      'Status of pending ration card, passport, or pension applications',
      'Copies of official inspection reports or tender documents'
    ]
  },
  {
    id: 'what-to-avoid',
    questionKey: 'What should I avoid asking in an RTI?',
    answerKey: 'Avoid asking for opinions, explanations, or questions starting with "Why did this happen?". The RTI Act requires government officers to provide existing records, not create explanations.',
    details: [
      'Incorrect: "Why has my road not been repaired for 2 years?"',
      'Correct: "Please provide certified copies of work orders and fund allocations for road repair in Ward 12 from 2024 to 2026."'
    ]
  },
  {
    id: 'find-department',
    questionKey: 'How do I find the right department?',
    answerKey: 'Check which government level handles your issue. For village roads, MGNREGA, or Gram Panchayat funds, select Rural Development or Block Development Office (BDO). For state highways, select Public Works Department (PWD). For ration cards, select Food & Civil Supplies.'
  },
  {
    id: 'after-submitting',
    questionKey: 'What happens after submitting an RTI?',
    answerKey: 'By law, the Public Information Officer (PIO) has 30 days to provide the information. If the information concerns life or liberty, the response must be given within 48 hours. If unanswered, you can file a First Appeal.'
  },
  {
    id: 'rti-fee',
    questionKey: 'Do I need to pay a fee?',
    answerKey: 'Yes, the standard statutory RTI application fee for Central and most State authorities is ₹10. Citizens below the poverty line (BPL) are exempt from paying any fee upon providing proof.'
  }
];

export default function HelpPage() {
  const [openItem, setOpenItem] = useState<string | null>('what-is-rti');
  const { t } = useLanguage();

  const toggleItem = (id: string) => {
    setOpenItem(openItem === id ? null : id);
  };

  return (
    <div className="space-y-8 font-normal text-slate-900">

      {/* Page Header */}
      <div className="bg-white border border-slate-300 rounded-xl px-8 lg:px-12 py-10 space-y-3 shadow-sm">
        <div className="inline-flex items-center gap-1.5 bg-slate-900 text-white text-sm font-semibold px-3.5 py-1.5 rounded">
          <HelpCircle className="w-4 h-4 text-amber-400" />
          <span>{t('citizenHelpLabel')}</span>
        </div>

        <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
          {t('helpPageTitle')}
        </h1>

        <p className="text-slate-700 text-base lg:text-lg leading-relaxed max-w-3xl">
          {t('helpPageDesc')}
        </p>
      </div>

      {/* FAQ Accordion */}
      <div className="space-y-3">
        {FAQ_ITEMS.map((faq) => {
          const isOpen = openItem === faq.id;
          return (
            <div
              key={faq.id}
              className="bg-white border border-slate-300 rounded-xl overflow-hidden shadow-sm transition-all"
            >
              <button
                onClick={() => toggleItem(faq.id)}
                className="w-full px-8 lg:px-12 py-5 min-h-[56px] text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
              >
                <span className="font-bold text-slate-900 text-lg lg:text-xl">
                  {faq.questionKey}
                </span>
                <div className="p-1 rounded bg-slate-100 text-slate-700 flex-shrink-0">
                  {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>

              {isOpen && (
                <div className="px-8 lg:px-12 pb-7 pt-2 text-slate-800 text-base lg:text-lg leading-relaxed border-t border-slate-100 space-y-3">
                  <p>{faq.answerKey}</p>
                  {faq.details && (
                    <ul className="list-disc list-inside space-y-2 bg-slate-50 p-4 rounded-lg border border-slate-200 text-slate-900 text-base">
                      {faq.details.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action Box */}
      <div className="bg-[#0f2942] text-white rounded-xl px-8 lg:px-12 py-10 flex flex-col lg:flex-row items-center justify-between gap-5 shadow-sm">
        <div className="space-y-2 text-center lg:text-left">
          <h3 className="text-xl lg:text-2xl font-bold text-white">{t('readyToPrepare')}</h3>
          <p className="text-slate-300 text-base lg:text-lg">{t('guidedStepByStep')}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <Link
            href="/search"
            className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-3.5 min-h-[48px] rounded-lg font-semibold text-base text-center border border-slate-600 transition-colors flex items-center justify-center"
          >
            {t('searchPublicInfoFirst')}
          </Link>

          <Link
            href="/rti/new"
            className="bg-amber-600 hover:bg-amber-700 text-white px-7 py-3.5 min-h-[48px] rounded-lg font-semibold text-base text-center transition-colors flex items-center justify-center gap-2"
          >
            <span>{t('startFilingRti')}</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
