'use client';

import { useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Search, Mic, Keyboard, Sparkles, ShieldCheck, ArrowRight,
  HelpCircle, FileText, CheckCircle2, AlertCircle, RefreshCw
} from 'lucide-react';
import ExistingRtiMatches from '@/components/ExistingRtiMatches';
import VoiceRtiInput from '@/components/VoiceRtiInput';
import { PineconeSearchResult } from '@/lib/pinecone';

function SearchExistingRtiContent() {
  const router = useRouter();
  const [question, setQuestion] = useState('');
  const [inputMode, setInputMode] = useState<'TYPE' | 'VOICE'>('TYPE');
  const [searching, setSearching] = useState(false);
  const [searchDone, setSearchDone] = useState(false);

  // Search Results
  const [matches, setMatches] = useState<PineconeSearchResult[]>([]);
  const [topMatch, setTopMatch] = useState<PineconeSearchResult | null>(null);
  const [matchCategory, setMatchCategory] = useState<'HIGH' | 'POSSIBLE' | 'NONE'>('NONE');
  const [matchTitle, setMatchTitle] = useState('');

  const handleSearch = async (queryToSearch?: string) => {
    const q = (queryToSearch || question).trim();
    if (!q) return;

    setQuestion(q);
    setSearching(true);
    setSearchDone(false);

    try {
      const res = await fetch('/api/rti/search-existing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ citizenQuestion: q })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMatches(data.matches || []);
        setTopMatch(data.topMatch || null);
        setMatchCategory(data.matchCategory || 'NONE');
        setMatchTitle(data.matchTitle || '');
        setSearchDone(true);
      } else {
        alert(data.error || 'Search failed. Please try again.');
      }
    } catch {
      alert('Network error while searching existing RTI database');
    } finally {
      setSearching(false);
    }
  };

  const handleVoiceConfirm = (transcript: string) => {
    setQuestion(transcript);
    setInputMode('TYPE');
    handleSearch(transcript);
  };



  const handleContinueNewRti = () => {
    router.push(`/rti/new?query=${encodeURIComponent(question)}`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 font-normal text-slate-900 pb-12">

      {/* PROTOTYPE DISCLAIMER BANNER */}
      <div className="bg-amber-50 border border-amber-300 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950 font-medium shadow-sm">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-amber-700 flex-shrink-0" />
          <div>
            <span className="font-bold block text-amber-900 text-sm">Prototype — Check Existing RTI Answers</span>
            <span>Independent citizen service prototype. Uses synthetic RTI data for demonstration purposes.</span>
          </div>
        </div>
        <span className="bg-amber-200 text-amber-900 text-xs font-bold px-3 py-1 rounded self-start sm:self-auto">
          Pinecone Semantic Database
        </span>
      </div>

      {/* HEADER HERO */}
      <div className="bg-white border border-slate-300 rounded-xl p-6 sm:p-8 space-y-4 shadow-sm text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-900 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-blue-700" />
          <span>Before You File — Search Database</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
          Check Existing RTI Answers
        </h1>

        <p className="text-base sm:text-lg text-slate-700 max-w-2xl mx-auto leading-relaxed">
          Before filing a duplicate RTI, search our database of previously answered RTI responses. If an official response exists, you can request human verification.
        </p>

        {/* INPUT MODE TOGGLE */}
        <div className="flex items-center justify-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-300 max-w-xs mx-auto pt-1">
          <button
            type="button"
            onClick={() => setInputMode('TYPE')}
            className={`px-4 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-1.5 ${
              inputMode === 'TYPE' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>Type</span>
          </button>
          <button
            type="button"
            onClick={() => setInputMode('VOICE')}
            className={`px-4 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-1.5 ${
              inputMode === 'VOICE' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>🎙 Speak</span>
          </button>
        </div>
      </div>

      {/* INPUT CARD */}
      <div className="bg-white border border-slate-300 rounded-xl p-6 sm:p-8 space-y-6 shadow-sm">
        {inputMode === 'TYPE' ? (
          <div className="space-y-4">
            <label className="block text-base font-semibold text-slate-800">
              Enter your RTI question:
            </label>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
                placeholder="e.g. How many government schools were constructed in Telangana during 2024?"
                className="flex-1 bg-slate-50 border border-slate-300 focus:border-amber-600 focus:bg-white rounded-lg p-3.5 text-slate-900 text-base outline-none transition-all min-h-[50px]"
              />

              <button
                type="button"
                onClick={() => handleSearch()}
                disabled={searching || !question.trim()}
                className="bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold px-7 py-3.5 rounded-lg text-base transition-colors flex items-center justify-center gap-2 shadow-sm min-h-[50px]"
              >
                {searching ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Searching...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    <span>Search Answers</span>
                  </>
                )}
              </button>
            </div>

            {/* SUGGESTED DEMO QUESTIONS */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-xs">
              <span className="font-bold text-slate-700 block uppercase tracking-wider">Try Demo Questions:</span>
              <div className="flex flex-wrap gap-2">
                {[
                  'How many government schools were constructed in Telangana during 2024?',
                  'How many RTI applications were received by Ministry of Railways in 2024?',
                  'How many passports were issued in India during 2024?',
                  'How many EPFO claims were settled in 2024?'
                ].map((demoText, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSearch(demoText)}
                    className="bg-white hover:bg-amber-50 border border-slate-300 text-slate-800 py-1.5 px-3 rounded font-medium text-left transition-colors"
                  >
                    "{demoText}"
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <VoiceRtiInput
            onConfirmText={handleVoiceConfirm}
            onSwitchToType={() => setInputMode('TYPE')}
          />
        )}
      </div>

      {/* SEARCH RESULTS */}
      {(searching || searchDone) && (
        <ExistingRtiMatches
          citizenQuestion={question}
          matches={matches}
          topMatch={topMatch}
          matchCategory={matchCategory}
          onContinueFiling={handleContinueNewRti}
          loading={searching}
        />
      )}

    </div>
  );
}

export default function ExistingRtiPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-slate-700 text-base font-normal">Loading RTI Answer Search...</div>}>
      <SearchExistingRtiContent />
    </Suspense>
  );
}
