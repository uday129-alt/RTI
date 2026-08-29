'use client';

import { useState, useEffect, Suspense, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight, ArrowLeft, CheckCircle2, AlertCircle, Plus, Trash2, Edit3,
  ShieldCheck, Download, Check, Send, HelpCircle, ExternalLink, Sparkles,
  RefreshCw, ChevronDown, CreditCard, Landmark, Smartphone, BadgeCheck,
  AlertTriangle, Copy, Globe, X, FileText, Mic, Keyboard, Languages
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CONTROLLED_AUTHORITIES, STATE_RTI_PORTALS, SEED_PUBLIC_SOURCES } from '@/data/mockData';
import { SUPPORTED_LANGUAGES, getLanguageByCode, SupportedLanguage } from '@/lib/languages';
import RightPlaceCheck from '@/components/RightPlaceCheck';
import VoiceRtiInput from '@/components/VoiceRtiInput';
import ExistingRtiMatches from '@/components/ExistingRtiMatches';
import { PineconeSearchResult } from '@/lib/pinecone';


// ─── TYPES ────────────────────────────────────────────────────────────────────

interface RtiFormState {
  originalRequest: string;
  originalInput: string;
  originalLanguage: string;
  rtiLanguage: string;
  department: string;
  questions: string[];
  translatedQuestions: string[];
  applicantName: string;
  applicantAddress: string;
  authority: string;
  authorityAiSuggested: boolean;
  authorityConfirmed: boolean;
  firstAppealEnabled: boolean;
  enableRtiScout: boolean;
}

interface AiAuthoritySuggestion {
  suggestedAuthority: string;
  authorityType: string;
  confidence: 'Strong match' | 'Possible match' | 'Needs confirmation';
  reasoning: string;
  alternativeAuthorities: string[];
  needsUserConfirmation: boolean;
}

interface JurisdictionResult {
  governmentLevel: 'CENTRAL' | 'STATE' | 'LOCAL' | 'UNCLEAR';
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  suggestedCentralAuthority: string | null;
  reason: string;
  needsClarification: boolean;
  clarificationQuestion?: string;
  clarificationOptions?: string[];
}

interface PaymentState {
  method: 'UPI' | 'CARD' | 'NET_BANKING' | null;
  upiId: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  bank: string;
  processing: boolean;
  success: boolean;
  transactionId: string | null;
  error: string | null;
}

// ─── STEP DEFINITIONS ─────────────────────────────────────────────────────────

const STEPS = [
  { num: 1, title: 'Describe Need' },
  { num: 2, title: 'Government Level Check' },
  { num: 3, title: 'Public Sources Search' },
  { num: 4, title: 'RTI Draft & Language' },
  { num: 5, title: 'Review Questions' },
  { num: 6, title: 'Payment' },
  { num: 7, title: 'Review & Submit' },
];

const DEMO_BANKS = ['State Bank of India (Demo)', 'Punjab National Bank (Demo)', 'HDFC Bank (Demo)', 'ICICI Bank (Demo)', 'Bank of Baroda (Demo)', 'Other Demo Bank'];

// ─── WIZARD CONTENT ───────────────────────────────────────────────────────────

function RtiWizardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const formRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState<number>(1);
  const [inputMode, setInputMode] = useState<'TYPE' | 'VOICE'>('TYPE');
  const [loadingAi, setLoadingAi] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<{ ref: string; dept: string; txnId: string } | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formulationError, setFormulationError] = useState<string | null>(null);

  // Jurisdiction & Authority state
  const [jurisLoading, setJurisLoading] = useState(false);
  const [jurisResult, setJurisResult] = useState<JurisdictionResult | null>(null);
  const [showStateDirectory, setShowStateDirectory] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [manualOverrideConfirmed, setManualOverrideConfirmed] = useState(false);

  // Authority state
  const [authLoading, setAuthLoading] = useState(false);
  const [authSuggestion, setAuthSuggestion] = useState<AiAuthoritySuggestion | null>(null);
  const [showManualDeptSelect, setShowManualDeptSelect] = useState(false);

  // Search Before You File state
  const [searchMatches, setSearchMatches] = useState<typeof SEED_PUBLIC_SOURCES>([]);
  const [existingMatches, setExistingMatches] = useState<PineconeSearchResult[]>([]);
  const [existingTopMatch, setExistingTopMatch] = useState<PineconeSearchResult | null>(null);
  const [existingMatchCategory, setExistingMatchCategory] = useState<'HIGH' | 'POSSIBLE' | 'NONE'>('NONE');
  const [existingVectorLoading, setExistingVectorLoading] = useState(false);


  // Payment state
  const [payment, setPayment] = useState<PaymentState>({
    method: null,
    upiId: 'demo@upi',
    cardNumber: '4111 1111 1111 1111',
    cardExpiry: '12/30',
    cardCvv: '***',
    bank: '',
    processing: false,
    success: false,
    transactionId: null,
    error: null
  });

  const [form, setForm] = useState<RtiFormState>({
    originalRequest: '',
    originalInput: '',
    originalLanguage: 'English',
    rtiLanguage: 'English',
    department: 'Ministry of Home Affairs',
    questions: [],
    translatedQuestions: [],
    applicantName: 'Rajesh Kumar (Demo Citizen)',
    applicantAddress: '123 Demo Colony, New Delhi',
    authority: 'Public Information Officer, Ministry of Home Affairs',
    authorityAiSuggested: false,
    authorityConfirmed: false,
    firstAppealEnabled: true,
    enableRtiScout: false,
  });

  const [aiSuggestions, setAiSuggestions] = useState<{
    summary: string;
    questions: string[];
    suggestedDepartment: string;
    suggestedAuthority: string;
  } | null>(null);

  const [checklist, setChecklist] = useState({
    clearQuestions: true,
    correctAuthority: true,
    noSensitiveInfo: true,
  });

  // Pre-fill query from URL
  useEffect(() => {
    const q = searchParams.get('query') || searchParams.get('q');
    if (q) {
      setForm(prev => ({ ...prev, originalRequest: q, originalInput: q }));
      setInputMode('TYPE');
    }
  }, [searchParams]);

  // Voice transcript confirmed
  const handleVoiceConfirm = (transcript: string, detectedLang: string) => {
    setForm(prev => ({
      ...prev,
      originalRequest: transcript,
      originalInput: transcript,
      originalLanguage: detectedLang
    }));
    setValidationError(null);
    setStep(2);
    runJurisdictionCheck(transcript);
  };

  // ─── STEP 1 -> STEP 2: JURISDICTION CHECK ────────────────────────────────────

  const handleStep1Next = () => {
    if (!form.originalRequest.trim()) {
      setValidationError('Please describe the information you are requesting before continuing.');
      return;
    }
    setValidationError(null);
    setStep(2);
    runJurisdictionCheck(form.originalRequest);
  };

  const runJurisdictionCheck = async (query: string) => {
    setJurisLoading(true);
    setJurisResult(null);
    setShowManualDeptSelect(false);
    setManualOverrideConfirmed(false);

    try {
      const res = await fetch('/api/ai/jurisdiction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originalRequest: query })
      });

      const data = await res.json();
      if (res.ok && data.governmentLevel) {
        const result = data as JurisdictionResult;
        setJurisResult(result);

        if (result.governmentLevel === 'CENTRAL' && result.suggestedCentralAuthority) {
          setForm(prev => ({
            ...prev,
            department: result.suggestedCentralAuthority!,
            authority: `Public Information Officer, ${result.suggestedCentralAuthority!}`,
            authorityAiSuggested: true,
            authorityConfirmed: false,
          }));
        } else if (result.governmentLevel === 'CENTRAL') {
          fetchAiAuthority(query);
        }
      } else {
        fetchAiAuthority(query);
      }
    } catch {
      fetchAiAuthority(query);
    } finally {
      setJurisLoading(false);
    }
  };

  const fetchAiAuthority = async (query: string) => {
    setAuthLoading(true);
    setAuthSuggestion(null);

    try {
      const res = await fetch('/api/ai/authority', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originalRequest: query })
      });

      const data = await res.json();
      if (res.ok && data.suggestedAuthority) {
        setAuthSuggestion(data as AiAuthoritySuggestion);
        setForm(prev => ({
          ...prev,
          department: data.suggestedAuthority,
          authority: `Public Information Officer, ${data.suggestedAuthority}`,
          authorityAiSuggested: true,
        }));
      } else {
        setShowManualDeptSelect(true);
      }
    } catch {
      setShowManualDeptSelect(true);
    } finally {
      setAuthLoading(false);
    }
  };

  // ─── STEP 2 -> STEP 3: SEARCH BEFORE YOU FILE ───────────────────────────────

  const handleProceedFromJurisdiction = async () => {
    if (!form.department.trim()) {
      setValidationError('Please select a Central Ministry or Department.');
      return;
    }
    setValidationError(null);
    setForm(prev => ({ ...prev, authorityConfirmed: true }));
    setStep(3);

    // Fetch topic-relevant public sources via search relevance API
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: form.originalRequest })
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.sources) && data.sources.length > 0) {
        setSearchMatches(data.sources);
      } else {
        const qLower = form.originalRequest.toLowerCase();
        const matched = SEED_PUBLIC_SOURCES.filter(src =>
          src.keywords.some(k => qLower.includes(k.toLowerCase())) ||
          qLower.includes(src.department.toLowerCase())
        );
        setSearchMatches(matched.length > 0 ? matched : SEED_PUBLIC_SOURCES.slice(0, 2));
      }
    } catch (err) {
      console.warn('Public source search API call failed:', err);
    }

    // Only trigger RTI Scout vector search if the citizen opted in
    if (form.enableRtiScout) {
      runExistingRtiSearch(form.originalRequest);
    }
  };

  const runExistingRtiSearch = async (query: string) => {
    setExistingVectorLoading(true);
    try {
      const res = await fetch('/api/rti/search-existing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ citizenQuestion: query })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setExistingMatches(data.matches || []);
        setExistingTopMatch(data.topMatch || null);
        setExistingMatchCategory(data.matchCategory || 'NONE');
      }
    } catch (err) {
      console.warn('Vector search error in wizard:', err);
    } finally {
      setExistingVectorLoading(false);
    }
  };




  const handleSelectClarification = (optionText: string) => {
    if (optionText.toLowerCase().includes('central')) {
      setJurisResult(prev => prev ? {
        ...prev,
        governmentLevel: 'CENTRAL',
        confidence: 'HIGH',
        reason: 'You selected a Central Government scope.'
      } : null);
      fetchAiAuthority(form.originalRequest);
    } else {
      setJurisResult(prev => prev ? {
        ...prev,
        governmentLevel: 'STATE',
        confidence: 'HIGH',
        reason: 'You indicated a State Government or local authority scope.'
      } : null);
    }
  };

  const handleCopyDraft = () => {
    const textToCopy = `RTI Application Information Requirement:\n${form.originalRequest}\n\nQuestions:\n${form.questions.length > 0 ? form.questions.join('\n') : form.originalRequest}`;
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopiedDraft(true);
      setTimeout(() => setCopiedDraft(false), 3000);
    }).catch(() => {
      alert('Draft copied to clipboard.');
    });
  };

  // ─── STEP 3 -> STEP 4: DRAFT & TRANSLATION ─────────────────────────────────

  const handleStep3Next = async () => {
    setValidationError(null);
    setFormulationError(null);
    setLoadingAi(true);
    setStep(4);

    try {
      const res = await fetch('/api/rti/formulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: form.originalRequest,
          originalRequest: form.originalRequest
        })
      });

      const data = await res.json();
      if (res.ok && data.questions && data.questions.length > 0) {
        setAiSuggestions({
          summary: data.summary || 'RTI Question Formulation',
          questions: data.questions,
          suggestedDepartment: data.suggestedDepartment || form.department,
          suggestedAuthority: data.suggestedAuthority || form.authority
        });

        setForm(prev => ({
          ...prev,
          questions: data.questions,
          translatedQuestions: data.questions
        }));

        if (form.rtiLanguage && form.rtiLanguage.toLowerCase() !== 'english') {
          handleTranslateRtiLanguage(form.rtiLanguage);
        }
      } else {
        setFormulationError(data.error || 'Failed to formulate RTI questions.');
      }
    } catch (err) {
      console.warn('RTI formulation AI call failed:', err);
      setFormulationError("We couldn't automatically formulate your RTI questions.");
    } finally {
      setLoadingAi(false);
    }
  };

  // Auto-trigger formulation when Step 4 is active and questions are empty
  useEffect(() => {
    if (step === 4 && form.questions.length === 0 && !loadingAi && form.originalRequest.trim()) {
      handleStep3Next();
    }
  }, [step, form.questions.length, form.originalRequest]);

  // Translate RTI questions into target draft language
  const handleTranslateRtiLanguage = async (targetLangName: string) => {
    setForm(prev => ({ ...prev, rtiLanguage: targetLangName }));
    if (targetLangName.toLowerCase() === 'english') {
      setForm(prev => ({
        ...prev,
        translatedQuestions: prev.questions
      }));
      return;
    }

    setTranslating(true);
    try {
      const res = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questions: form.questions.length > 0 ? form.questions : [form.originalRequest],
          targetLanguage: targetLangName
        })
      });
      const data = await res.json();
      if (res.ok && data.translatedQuestions) {
        setForm(prev => ({ ...prev, translatedQuestions: data.translatedQuestions }));
      }
    } catch {
      // Fallback
    } finally {
      setTranslating(false);
    }
  };

  const handleUseAiWording = () => {
    setStep(5);
  };

  const handleAddQuestion = () => {
    setForm(prev => ({
      ...prev,
      questions: [...prev.questions, 'Please provide certified copies of records for...'],
      translatedQuestions: [...prev.translatedQuestions, 'Please provide certified copies of records for...']
    }));
  };

  const handleQuestionChange = (index: number, val: string) => {
    setForm(prev => {
      const updatedQ = [...prev.questions];
      updatedQ[index] = val;
      const updatedT = [...prev.translatedQuestions];
      updatedT[index] = val;
      return { ...prev, questions: updatedQ, translatedQuestions: updatedT };
    });
  };

  const handleDeleteQuestion = (index: number) => {
    setForm(prev => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
      translatedQuestions: prev.translatedQuestions.filter((_, i) => i !== index)
    }));
  };

  // ─── DEMO PAYMENT ─────────────────────────────────────────────────────────

  const handleDemoPayment = async () => {
    if (!payment.method) {
      setPayment(prev => ({ ...prev, error: 'Please select a payment method.' }));
      return;
    }
    if (payment.processing || payment.success) return;

    setPayment(prev => ({ ...prev, processing: true, error: null }));

    try {
      const res = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: payment.method,
          amount: 10,
          upiId: payment.upiId,
          cardNumber: payment.cardNumber,
          bank: payment.bank
        })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setPayment(prev => ({
          ...prev,
          processing: false,
          success: true,
          transactionId: data.transactionId,
          error: null
        }));
        setTimeout(() => setStep(7), 1500);
      } else {
        setPayment(prev => ({
          ...prev,
          processing: false,
          error: data.error || 'Payment could not be completed. No amount has been charged.'
        }));
      }
    } catch {
      setPayment(prev => ({
        ...prev,
        processing: false,
        error: 'Payment failed due to a network error. Please try again.'
      }));
    }
  };

  // ─── FINAL SUBMISSION ─────────────────────────────────────────────────────

  const handleSubmitDemo = async () => {
    setValidationError(null);
    setSubmitError(null);

    const activeQuestions = form.translatedQuestions.length > 0 ? form.translatedQuestions : form.questions;

    const missing: string[] = [];
    if (!form.originalRequest.trim() && activeQuestions.length === 0) missing.push('Information Requested');
    if (!form.department.trim()) missing.push('Central Ministry / Department');
    if (!payment.success && !payment.transactionId) missing.push('Payment');

    if (missing.length > 0) {
      setValidationError(`Please complete all required fields before submitting: ${missing.join(', ')}`);
      if (formRef.current) formRef.current.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/rti', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.originalRequest.slice(0, 60),
          originalRequest: form.originalRequest,
          originalInput: form.originalInput || form.originalRequest,
          originalLanguage: form.originalLanguage,
          preferredLanguage: form.originalLanguage,
          rtiLanguage: form.rtiLanguage,
          improvedRequest: activeQuestions.join('\n'),
          questions: form.questions,
          translatedQuestions: form.translatedQuestions,
          department: form.department,
          authority: form.authority,
          authorityRecord: {
            name: form.department,
            type: 'Ministry',
            aiSuggested: form.authorityAiSuggested,
            citizenConfirmed: form.authorityConfirmed,
          },
          payment: {
            status: payment.success ? 'SUCCESS' : 'PENDING',
            amount: 10,
            method: payment.method,
            transactionId: payment.transactionId
          },
          firstAppealEnabled: form.firstAppealEnabled
        })
      });

      const data = await res.json();

      if (!res.ok || !data.success || !data.request) {
        throw new Error(data.error || 'Failed to save demo application.');
      }

      setSubmittedData({
        ref: data.request.applicationNumber || data.request.referenceNumber || 'RTI-DEMO-2026-000123',
        dept: form.department,
        txnId: payment.transactionId || 'DEMO-TXN-2026-000000'
      });

      try { confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } }); } catch {}

    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('RTI demo submission failure:', message);
      setSubmitError('We couldn\'t submit your application. Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      const activeQs = form.translatedQuestions.length > 0 ? form.translatedQuestions : form.questions;
      const res = await fetch('/api/rti/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referenceNumber: submittedData?.ref || 'RTI-DEMO-2026-000123',
          authority: form.authority,
          department: form.department,
          applicantName: form.applicantName,
          applicantAddress: form.applicantAddress,
          questions: activeQs.length > 0 ? activeQs : [form.originalRequest]
        })
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${submittedData?.ref || 'RTI-DEMO'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      alert('Failed to generate PDF. Please try again.');
    }
  };

  // ─── RENDER ───────────────────────────────────────────────────────────────

  return (
    <div ref={formRef} className="max-w-6xl mx-auto space-y-6 font-normal text-slate-900">

      {/* Validation Error Alert */}
      {validationError && (
        <div className="bg-red-50 border border-red-300 rounded-lg p-4 text-red-950 text-base flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-700" />
          <div>{validationError}</div>
        </div>
      )}

      {/* Submit Error Alert */}
      {submitError && (
        <div className="bg-red-50 border border-red-300 rounded-lg p-4 text-red-950 text-base flex flex-col gap-2">
          <div className="flex items-center gap-2 font-bold text-red-900">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-700" />
            <span>We couldn't submit your application</span>
          </div>
          <p>{submitError}</p>
        </div>
      )}

      {/* MOBILE PROGRESS BAR */}
      {!submittedData && (
        <div className="lg:hidden bg-white border border-slate-300 rounded-lg p-4 shadow-sm space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-slate-700">
            <span className="text-amber-800 font-bold">STEP {step} OF {STEPS.length}</span>
            <span>{STEPS[step - 1]?.title}</span>
          </div>
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              className="bg-amber-600 h-full transition-all duration-300"
              style={{ width: `${(step / STEPS.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* DESKTOP TWO-COLUMN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* LEFT-SIDE PROGRESS SIDEBAR (DESKTOP) */}
        {!submittedData && (
          <aside className="hidden lg:block lg:col-span-4 space-y-6 sticky top-20">

            <div className="bg-white border border-slate-300 rounded-lg p-5 shadow-sm space-y-3">
              <div className="space-y-0.5">
                <span className="text-xs text-slate-500 uppercase font-semibold">Filing Portal</span>
                <h3 className="text-lg font-extrabold text-slate-900">Central RTI Portal</h3>
              </div>
              <div className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-200 text-blue-950 px-2.5 py-1 rounded text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-blue-700" />
                <span>Central Public Authorities</span>
              </div>
            </div>

            <div className="bg-white border border-slate-300 rounded-lg p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider border-b border-slate-200 pb-2">
                RTI Progress
              </h3>
              <nav className="space-y-1.5">
                {STEPS.map((s) => {
                  const isCurrent = step === s.num;
                  const isCompleted = step > s.num;
                  return (
                    <div
                      key={s.num}
                      className={`p-3 rounded-lg flex items-center justify-between gap-3 text-sm transition-colors ${
                        isCurrent
                          ? 'bg-amber-50 border border-amber-300 font-bold text-slate-900'
                          : isCompleted
                          ? 'bg-slate-50 text-slate-700'
                          : 'text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 ${
                            isCurrent
                              ? 'bg-amber-600 text-white'
                              : isCompleted
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.num}
                        </div>
                        <span className={isCurrent ? 'font-bold text-slate-900' : 'font-normal'}>
                          {s.title}
                        </span>
                      </div>
                      {isCompleted && <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />}
                    </div>
                  );
                })}
              </nav>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-5 shadow-sm space-y-2 text-xs text-amber-950">
              <div className="flex items-center gap-2 font-bold text-amber-900 text-sm">
                <Languages className="w-4 h-4 text-amber-700 flex-shrink-0" />
                <span>Multilingual &amp; Voice Protected</span>
              </div>
              <p className="leading-relaxed">
                Speak in your Indian language or type. We ensure your RTI draft preserves your meaning and reaches the right level of government.
              </p>
            </div>

          </aside>
        )}

        {/* MAIN CONTENT COLUMN */}
        <main className={submittedData ? 'col-span-12 max-w-3xl mx-auto' : 'lg:col-span-8'}>

          {/* ══════════════════════════════════════════════════════════
              STEP 1: Describe Your Need (Type or Voice Input)
          ══════════════════════════════════════════════════════════ */}
          {step === 1 && !submittedData && (
            <div className="bg-white border border-slate-300 rounded-lg p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="border-b border-slate-200 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-sm font-semibold text-amber-800 uppercase tracking-wider">STEP 1 OF {STEPS.length}</span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">What information do you need?</h1>
                </div>

                {/* Input Mode Switcher Buttons */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-300 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setInputMode('TYPE')}
                    className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-1.5 ${
                      inputMode === 'TYPE' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    <Keyboard className="w-3.5 h-3.5" />
                    <span>Type</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('VOICE')}
                    className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-1.5 ${
                      inputMode === 'VOICE' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>🎙 Speak</span>
                  </button>
                </div>
              </div>

              {/* TYPE INPUT (DEFAULT & PRIMARY) */}
              {inputMode === 'TYPE' ? (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-base font-semibold text-slate-800">
                      Type your RTI requirement <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      rows={5}
                      value={form.originalRequest}
                      onChange={(e) => setForm(prev => ({ ...prev, originalRequest: e.target.value, originalInput: e.target.value }))}
                      placeholder="Type your question in your own words..."
                      className="w-full bg-slate-50 border border-slate-300 focus:border-amber-600 focus:bg-white rounded p-4 text-slate-900 text-base sm:text-lg outline-none transition-all min-h-[140px]"
                    />
                  </div>

                  {/* Secondary Speak instead button below/alongside & Primary Continue button */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setInputMode('VOICE')}
                      className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold px-5 py-3 rounded-lg border border-slate-300 transition-colors text-base flex items-center justify-center gap-2 min-h-[48px]"
                    >
                      <Mic className="w-5 h-5 text-amber-700" />
                      <span>🎙 Speak instead</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleStep1Next}
                      disabled={!form.originalRequest.trim()}
                      className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold px-8 py-3.5 min-h-[48px] rounded-lg transition-colors text-base sm:text-lg flex items-center justify-center gap-2 shadow-sm"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded p-4 text-sm text-slate-700 space-y-2">
                    <span className="font-semibold text-slate-900 block">Example questions citizens ask:</span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        'How much money was spent on cybercrime in India during 2025?',
                        'What was allocated to Indian Railways in 2025?',
                        'How much was spent under PM-KISAN scheme?',
                        'How much was spent repairing roads in my village?'
                      ].map((exampleText, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setForm(prev => ({ ...prev, originalRequest: exampleText, originalInput: exampleText }))}
                          className="bg-white hover:bg-amber-50 border border-slate-300 text-slate-800 text-xs py-1.5 px-3 rounded transition-colors text-left font-medium"
                        >
                          "{exampleText}"
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* VOICE INPUT COMPONENT (SECONDARY ACCESS) */
                <div className="space-y-4">
                  <VoiceRtiInput
                    onConfirmText={handleVoiceConfirm}
                    onSwitchToType={() => setInputMode('TYPE')}
                  />
                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => setInputMode('TYPE')}
                      className="text-sm font-semibold text-slate-700 hover:text-slate-900 underline"
                    >
                      Back to typing input
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              STEP 2: Government Level Jurisdiction Check
          ══════════════════════════════════════════════════════════ */}
          {step === 2 && !submittedData && (
            <div className="bg-white border border-slate-300 rounded-lg p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="border-b border-slate-200 pb-3 space-y-1">
                <span className="text-sm font-semibold text-amber-800 uppercase tracking-wider">STEP 2 OF {STEPS.length} — CHECK BEFORE YOU FILE</span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Which government level has this information?</h1>
                <p className="text-slate-700 text-base sm:text-lg">
                  We check whether your question concerns the Central Government or a State Government to prevent lost time and non-refundable fees.
                </p>
              </div>

              {(jurisLoading || authLoading) && (
                <div className="py-12 text-center text-slate-700 space-y-3">
                  <div className="w-8 h-8 border-3 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-base font-semibold">Analyzing government level for your question…</p>
                  <p className="text-sm text-slate-500">Checking against Central &amp; State administrative structures.</p>
                </div>
              )}

              {jurisResult?.governmentLevel === 'CENTRAL' && !jurisLoading && (
                <div className="space-y-5">
                  <div className="bg-emerald-50 border-2 border-emerald-400 rounded-xl p-5 sm:p-6 space-y-3">
                    <div className="flex items-center gap-2 text-emerald-950 font-bold text-lg">
                      <CheckCircle2 className="w-6 h-6 text-emerald-700 flex-shrink-0" />
                      <span>✓ This looks like a Central Government request</span>
                    </div>

                    <p className="text-slate-800 text-base leading-relaxed">
                      {jurisResult.reason || 'Based on what you asked, this information appears to relate to a Central Government subject or public authority.'}
                    </p>

                    {form.department && (
                      <div className="bg-white border border-emerald-300 rounded-lg p-4 space-y-1">
                        <span className="text-xs font-semibold text-emerald-800 uppercase block">Suggested Central Department</span>
                        <p className="text-xl font-extrabold text-slate-900">{form.department}</p>
                        <p className="text-sm text-slate-600">{form.authority}</p>
                      </div>
                    )}
                  </div>

                  {/* RTI SCOUT OPT-IN CARD */}
                  <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-5 space-y-3">
                    <div className="flex items-start gap-3">
                      <input
                        id="rtiScoutCheckbox"
                        type="checkbox"
                        checked={form.enableRtiScout}
                        onChange={(e) => setForm(prev => ({ ...prev, enableRtiScout: e.target.checked }))}
                        className="w-5 h-5 accent-amber-600 rounded mt-0.5 flex-shrink-0 cursor-pointer"
                      />
                      <label htmlFor="rtiScoutCheckbox" className="cursor-pointer space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 bg-amber-600 text-white text-xs font-extrabold px-2.5 py-0.5 rounded-md uppercase tracking-wide">
                            <Sparkles className="w-3 h-3" />
                            RTI SCOUT
                          </span>
                          <span className="font-extrabold text-slate-900 text-base">Was It Asked Before?</span>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          Check whether other citizens have already asked a similar RTI question — and potentially receive the information faster.
                        </p>
                      </label>
                    </div>

                    {form.enableRtiScout && (
                      <div className="ml-8 bg-emerald-50 border border-emerald-300 rounded-lg px-4 py-2.5 text-xs text-emerald-900 font-semibold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                        <span>RTI Scout will check previous RTI records when you continue.</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={handleProceedFromJurisdiction}
                      className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-3.5 min-h-[48px] rounded transition-colors text-base flex items-center justify-center gap-2"
                    >
                      <BadgeCheck className="w-5 h-5" />
                      <span>Continue with this RTI</span>
                    </button>
                    <button
                      onClick={() => setShowManualDeptSelect(true)}
                      className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-semibold px-5 py-3.5 min-h-[48px] rounded transition-colors text-base flex items-center justify-center gap-1.5"
                    >
                      <ChevronDown className="w-5 h-5" />
                      <span>Choose another Central authority</span>
                    </button>
                  </div>
                </div>
              )}

              {(jurisResult?.governmentLevel === 'STATE' || jurisResult?.governmentLevel === 'LOCAL') && !jurisLoading && (
                <div className="space-y-5">
                  <div className="bg-red-50 border-2 border-red-400 rounded-xl p-5 sm:p-6 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-red-100 border border-red-300 text-red-800 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <AlertTriangle className="w-6 h-6 text-red-700" />
                      </div>
                      <div className="space-y-1">
                        <h2 className="text-xl font-extrabold text-red-950">⚠ This may not belong on this portal</h2>
                        <p className="text-base text-red-900 font-semibold">
                          Based on your question, the information you are requesting appears more likely to be held by a State Government or local authority.
                        </p>
                      </div>
                    </div>

                    <div className="bg-white border border-red-200 rounded-lg p-4 text-sm text-slate-800 space-y-2">
                      <strong className="block text-slate-900 font-semibold text-base">Why we flagged this:</strong>
                      <p className="leading-relaxed">{jurisResult.reason}</p>
                    </div>

                    <div className="bg-amber-100 border border-amber-300 rounded-lg p-4 text-xs sm:text-sm text-amber-950 space-y-1 font-medium">
                      <strong>Official Notice:</strong> This application portal is strictly for Central Government Public Authorities. Filing a State Government RTI through the Central portal may result in your application being returned without refund of the application fee.
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-base font-bold text-slate-900">What would you like to do?</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <button
                        onClick={() => setShowStateDirectory(true)}
                        className="bg-blue-800 hover:bg-blue-900 text-white font-bold p-4 rounded-lg text-left transition-colors flex flex-col justify-between gap-3 shadow-sm"
                      >
                        <Globe className="w-6 h-6 text-blue-200" />
                        <div>
                          <span className="block text-base">Find State RTI Portal</span>
                          <span className="text-xs text-blue-200 font-normal">View verified official State RTI links &amp; directory</span>
                        </div>
                      </button>

                      <button
                        onClick={handleCopyDraft}
                        className="bg-slate-800 hover:bg-slate-900 text-white font-bold p-4 rounded-lg text-left transition-colors flex flex-col justify-between gap-3 shadow-sm"
                      >
                        <Copy className="w-6 h-6 text-slate-300" />
                        <div>
                          <span className="block text-base">{copiedDraft ? '✓ Draft Copied!' : 'Save / Copy My Draft'}</span>
                          <span className="text-xs text-slate-300 font-normal">Don't lose the text you've typed</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setStep(1)}
                        className="bg-white border-2 border-slate-300 hover:bg-slate-50 text-slate-900 font-bold p-4 rounded-lg text-left transition-colors flex flex-col justify-between gap-3"
                      >
                        <ArrowLeft className="w-6 h-6 text-slate-600" />
                        <div>
                          <span className="block text-base">Go Back &amp; Edit Question</span>
                          <span className="text-xs text-slate-500 font-normal">Revise to ask about a Central subject</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200">
                    <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={manualOverrideConfirmed}
                        onChange={(e) => setManualOverrideConfirmed(e.target.checked)}
                        className="w-4 h-4 accent-amber-600 rounded mt-0.5 flex-shrink-0"
                      />
                      <span>I understand this is a Central RTI portal and my fee may not be refunded if filed incorrectly. I still want to select a Central authority manually.</span>
                    </label>

                    {manualOverrideConfirmed && (
                      <div className="mt-3">
                        <button
                          onClick={() => { setShowManualDeptSelect(true); handleProceedFromJurisdiction(); }}
                          className="bg-slate-700 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2 rounded"
                        >
                          Proceed with Central Authority Selection
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {jurisResult?.governmentLevel === 'UNCLEAR' && !jurisLoading && (
                <div className="space-y-5">
                  <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-5 sm:p-6 space-y-4">
                    <div className="flex items-center gap-2 text-amber-950 font-bold text-lg">
                      <HelpCircle className="w-6 h-6 text-amber-700 flex-shrink-0" />
                      <span>We need a little more information</span>
                    </div>

                    <p className="text-slate-800 text-base leading-relaxed">
                      {jurisResult.reason || 'Your question could relate to either Central or State Government authorities.'}
                    </p>

                    <div className="bg-white border border-amber-200 rounded-lg p-4 space-y-3">
                      <strong className="block text-slate-900 font-semibold text-base">
                        {jurisResult.clarificationQuestion || 'Which organization or government level are you asking about?'}
                      </strong>

                      <div className="flex flex-col gap-2">
                        {(jurisResult.clarificationOptions || [
                          'Central Government Ministry / Department',
                          'State Government or Local Body'
                        ]).map((option, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSelectClarification(option)}
                            className="bg-slate-50 hover:bg-amber-100 border border-slate-300 hover:border-amber-400 text-slate-900 font-medium p-3 rounded-lg text-left text-sm transition-colors flex items-center justify-between"
                          >
                            <span>{option}</span>
                            <ArrowRight className="w-4 h-4 text-slate-400" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {showManualDeptSelect && (
                <div className="space-y-3 bg-slate-50 border border-slate-300 rounded-lg p-4">
                  <label className="block text-base font-semibold text-slate-800">
                    Select Central Ministry / Department <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={form.department}
                    onChange={(e) => {
                      setForm(prev => ({
                        ...prev,
                        department: e.target.value,
                        authority: `Public Information Officer, ${e.target.value}`,
                        authorityAiSuggested: false,
                        authorityConfirmed: true,
                      }));
                    }}
                    className="w-full bg-white border border-slate-300 focus:border-amber-600 rounded px-4 py-3 min-h-[44px] text-slate-900 text-base sm:text-lg outline-none"
                  >
                    <option value="">— Select a Central Ministry —</option>
                    {CONTROLLED_AUTHORITIES.map(a => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                <button
                  onClick={() => setStep(1)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold px-6 py-3 min-h-[44px] rounded transition-colors text-base flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Go Back</span>
                </button>

                {jurisResult?.governmentLevel === 'CENTRAL' && (
                  <button
                    onClick={handleProceedFromJurisdiction}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-6 py-3 min-h-[44px] rounded transition-colors text-base sm:text-lg flex items-center justify-center gap-2"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              STEP 3: Public Sources Check + RTI Scout (optional)
          ══════════════════════════════════════════════════════════ */}
          {step === 3 && !submittedData && (
            <div className="bg-white border border-slate-300 rounded-lg p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="border-b border-slate-200 pb-3 space-y-1">
                <span className="text-sm font-semibold text-amber-800 uppercase tracking-wider">STEP 3 OF {STEPS.length} — PUBLIC SOURCES CHECK</span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Is this information already public?</h1>
                <p className="text-slate-700 text-base sm:text-lg">
                  Before filing an RTI, check if the records are already available on official Central Government portals.
                </p>
              </div>

              {/* RTI SCOUT RESULTS — only when citizen opted in */}
              {form.enableRtiScout && (
                <div className="space-y-3">
                  <ExistingRtiMatches
                    citizenQuestion={form.originalRequest}
                    matches={existingMatches}
                    topMatch={existingTopMatch}
                    matchCategory={existingMatchCategory}
                    onContinueFiling={handleStep3Next}
                    loading={existingVectorLoading}
                  />
                </div>
              )}

              {/* Official Public Sources */}
              <div className="space-y-4 pt-2 border-t border-slate-200">
                <h2 className="text-base font-bold text-slate-900">Official Government Portals &amp; Repositories</h2>
                {searchMatches.map((src, i) => (
                  <div key={i} className="bg-slate-50 border border-slate-300 rounded-lg p-4 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-slate-900 text-lg">{src.sourceName}</h3>
                        <p className="text-xs text-amber-900 font-semibold">{src.department}</p>
                      </div>
                      <a
                        href={src.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-white border border-slate-300 hover:bg-slate-100 text-blue-900 font-semibold px-3 py-1.5 rounded text-xs flex items-center gap-1 min-h-[36px]"
                      >
                        <span>Visit Portal</span>
                        <ExternalLink className="w-3.5 h-3.5 text-blue-700" />
                      </a>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">{src.description}</p>
                    {(src as any).matchReason && (
                      <p className="text-xs text-amber-950 bg-amber-50 px-2.5 py-1 rounded border border-amber-200 font-medium">
                        <strong>Relevance:</strong> {(src as any).matchReason}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-950 space-y-1">
                <strong className="block font-semibold text-slate-900">Information not found on public portals?</strong>
                <p className="text-slate-800">You can proceed with preparing your formal RTI application to request official certified copies.</p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                <button
                  onClick={() => setStep(2)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold px-6 py-3 min-h-[44px] rounded transition-colors text-base flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Go Back</span>
                </button>
                <button
                  onClick={handleStep3Next}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-6 py-3 min-h-[44px] rounded transition-colors text-base sm:text-lg flex items-center justify-center gap-2"
                >
                  <span>Prepare RTI Draft</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              STEP 4: RTI Draft & Language Selection
          ══════════════════════════════════════════════════════════ */}
          {step === 4 && !submittedData && (
            <div className="bg-white border border-slate-300 rounded-lg p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="border-b border-slate-200 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-sm font-semibold text-amber-800 uppercase tracking-wider">STEP 4 OF {STEPS.length}</span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Tell us what you want to ask</h1>
                </div>

                {/* RTI Draft Target Language Selector */}
                <div className="flex items-center gap-2 bg-slate-100 p-2 rounded-lg border border-slate-300">
                  <Languages className="w-4 h-4 text-amber-700 flex-shrink-0" />
                  <span className="text-xs font-semibold text-slate-700">RTI Language:</span>
                  <select
                    value={form.rtiLanguage}
                    onChange={(e) => handleTranslateRtiLanguage(e.target.value)}
                    className="bg-white border border-slate-300 rounded px-2.5 py-1 text-xs font-bold text-slate-900 outline-none"
                  >
                    {SUPPORTED_LANGUAGES.map(l => (
                      <option key={l.code} value={l.name}>{l.nativeName} ({l.name})</option>
                    ))}
                  </select>
                </div>
              </div>

              {loadingAi || translating ? (
                <div className="py-12 text-center text-slate-700 space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-8 shadow-sm">
                  <div className="w-10 h-10 border-3 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-lg font-extrabold text-slate-900">
                    {translating ? `Translating RTI questions into ${form.rtiLanguage}…` : 'Preparing your RTI questions...'}
                  </p>
                  <p className="text-sm text-slate-600">
                    Formulating clear, specific RTI questions based on your request.
                  </p>
                </div>
              ) : formulationError && form.questions.length === 0 ? (
                <div className="bg-red-50 border-2 border-red-300 rounded-xl p-6 text-center space-y-4 shadow-sm">
                  <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-red-950">We couldn't automatically formulate your RTI questions.</h3>
                    <p className="text-sm text-red-900">{formulationError}</p>
                  </div>
                  <div className="flex justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => handleStep3Next()}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-6 py-2.5 rounded-lg text-sm transition-colors"
                    >
                      Try Again
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const fallbackQ = `1. Please provide official records and certified information regarding: "${form.originalRequest}"`;
                        setForm(prev => ({
                          ...prev,
                          questions: [fallbackQ],
                          translatedQuestions: [fallbackQ]
                        }));
                        setFormulationError(null);
                      }}
                      className="bg-slate-800 hover:bg-slate-900 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors"
                    >
                      Use Original Question
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-50 border border-slate-300 rounded p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-800 uppercase tracking-wider block">Your Original Input</span>
                        <span className="text-xs bg-slate-200 px-2 py-0.5 rounded font-semibold text-slate-700">{form.originalLanguage}</span>
                      </div>
                      <p className="text-slate-800 text-base bg-white p-3.5 rounded border border-slate-200 italic">
                        "{form.originalRequest}"
                      </p>
                    </div>

                    <div className="bg-emerald-50 border border-emerald-300 rounded p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-emerald-950 uppercase tracking-wider block">Formulated RTI Questions</span>
                        <span className="text-xs bg-emerald-200 text-emerald-950 px-2 py-0.5 rounded font-bold">{form.rtiLanguage}</span>
                      </div>
                      <ul className="space-y-2 text-base text-emerald-950">
                        {(form.translatedQuestions.length > 0 ? form.translatedQuestions : form.questions).map((q, i) => (
                          <li key={i} className="bg-white p-3 rounded border border-emerald-200 flex items-start gap-2 font-medium">
                            <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0 mt-0.5" />
                            <span>{q}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {form.rtiLanguage.toLowerCase() !== 'english' && (
                    <div className="bg-amber-50 border border-amber-300 rounded p-3 text-xs text-amber-950 space-y-1">
                      <strong>Translation Notice:</strong> Government department names ({form.department}) remain in official format. Please review the translation before continuing.
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
                    <button
                      onClick={handleUseAiWording}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-6 py-3.5 min-h-[48px] rounded-lg text-base sm:text-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Check className="w-5 h-5" />
                      <span>Use Formulated Questions &amp; Continue</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              STEP 5: Review & Edit Questions
          ══════════════════════════════════════════════════════════ */}
          {step === 5 && !submittedData && (
            <div className="bg-white border border-slate-300 rounded-lg p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="border-b border-slate-200 pb-3 space-y-1">
                <span className="text-sm font-semibold text-amber-800 uppercase tracking-wider">STEP 5 OF {STEPS.length}</span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Review your application questions</h1>
                <p className="text-slate-700 text-base sm:text-lg">
                  Edit your questions or target Central authority before proceeding to payment.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-base font-semibold text-slate-800">
                    Specific Questions ({form.questions.length > 0 ? form.questions.length : 1})
                  </label>
                  <button
                    onClick={handleAddQuestion}
                    className="text-base font-semibold text-amber-800 hover:underline flex items-center gap-1 min-h-[44px] px-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Question</span>
                  </button>
                </div>

                {(form.questions.length > 0 ? form.questions : [form.originalRequest]).map((q, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-base font-semibold text-slate-600 w-6">{idx + 1}.</span>
                    <input
                      type="text"
                      value={q}
                      onChange={(e) => handleQuestionChange(idx, e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-300 focus:bg-white rounded px-4 py-3 min-h-[44px] text-slate-900 text-base sm:text-lg outline-none"
                    />
                    <button
                      onClick={() => handleDeleteQuestion(idx)}
                      className="text-slate-600 hover:text-red-700 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
                      title="Remove question"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="bg-slate-50 border border-slate-300 rounded p-4 space-y-2">
                <label className="block text-base font-semibold text-slate-800">
                  Target Central Public Information Officer (CPIO)
                </label>
                <input
                  type="text"
                  value={form.authority}
                  onChange={(e) => setForm(prev => ({ ...prev, authority: e.target.value }))}
                  className="w-full bg-white border border-slate-300 rounded px-4 py-3 min-h-[44px] text-slate-900 text-base sm:text-lg outline-none"
                />
                <p className="text-sm text-slate-600">
                  Ministry/Department: <strong>{form.department}</strong> (Central Public Authority)
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                <button
                  onClick={() => setStep(4)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold px-6 py-3 min-h-[44px] rounded transition-colors text-base flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Go Back</span>
                </button>
                <button
                  onClick={() => setStep(6)}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-6 py-3 min-h-[44px] rounded transition-colors text-base sm:text-lg flex items-center justify-center gap-2"
                >
                  <span>Proceed to Payment Safety Check</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              STEP 6: Right Place Check & Demo Payment
          ══════════════════════════════════════════════════════════ */}
          {step === 6 && !submittedData && (
            <div className="bg-white border border-slate-300 rounded-lg p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="border-b border-slate-200 pb-3 space-y-1">
                <span className="text-sm font-semibold text-amber-800 uppercase tracking-wider">STEP 6 OF {STEPS.length} — PAYMENT SAFETY</span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Application Fee &amp; Final Verification</h1>
                <p className="text-slate-700 text-base sm:text-lg">
                  RTI applications require a fee of ₹10 under the RTI Act, 2005.
                </p>
              </div>

              <RightPlaceCheck
                originalQuery={form.originalRequest}
                selectedDepartment={form.department}
                governmentLevel={jurisResult?.governmentLevel || 'CENTRAL'}
                onFixAuthority={() => setStep(2)}
                onRecheckQuery={() => setStep(1)}
              />

              {payment.success && (
                <div className="bg-emerald-50 border-2 border-emerald-400 rounded-xl p-6 text-center space-y-3">
                  <div className="w-14 h-14 bg-emerald-100 border border-emerald-300 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-9 h-9 text-emerald-700" />
                  </div>
                  <h2 className="text-xl font-extrabold text-emerald-900">Payment Successful</h2>
                  <div className="text-slate-800 text-base space-y-1">
                    <p><strong>Amount:</strong> ₹10</p>
                    <p><strong>Demo Transaction ID:</strong> <code className="bg-slate-100 px-2 py-0.5 rounded font-mono text-sm">{payment.transactionId}</code></p>
                  </div>
                  <p className="text-sm text-emerald-800 font-semibold">Proceeding to final review…</p>
                </div>
              )}

              {!payment.success && (
                <div className="space-y-5 pt-2">
                  <div className="bg-slate-50 border border-slate-300 rounded-xl p-5 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Central RTI Fee</p>
                      <p className="text-4xl font-extrabold text-slate-900">₹10</p>
                      <p className="text-xs text-slate-500">RTI Act, 2005 — Section 6(1)</p>
                    </div>
                    <div className="bg-amber-100 border border-amber-300 text-amber-900 px-3 py-1.5 rounded text-xs font-bold">
                      DEMO PAYMENT
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-base font-semibold text-slate-800">Select Payment Method</p>

                    <label className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${payment.method === 'UPI' ? 'border-amber-500 bg-amber-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
                      <input
                        type="radio"
                        name="payMethod"
                        value="UPI"
                        checked={payment.method === 'UPI'}
                        onChange={() => setPayment(prev => ({ ...prev, method: 'UPI', error: null }))}
                        className="w-5 h-5 accent-amber-600"
                      />
                      <Smartphone className="w-5 h-5 text-amber-700" />
                      <span className="text-base font-semibold text-slate-900">UPI</span>
                    </label>

                    {payment.method === 'UPI' && (
                      <div className="ml-4 pl-4 border-l-2 border-amber-300 space-y-2">
                        <label className="block text-sm font-semibold text-slate-700">Demo UPI ID</label>
                        <input
                          type="text"
                          value={payment.upiId}
                          onChange={(e) => setPayment(prev => ({ ...prev, upiId: e.target.value }))}
                          className="w-full sm:w-72 bg-slate-50 border border-slate-300 rounded px-4 py-2.5 min-h-[44px] text-slate-900 text-base outline-none"
                          placeholder="demo@upi"
                        />
                        <p className="text-xs text-slate-500">Demo field — no real UPI money charged.</p>
                      </div>
                    )}

                    <label className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${payment.method === 'CARD' ? 'border-amber-500 bg-amber-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
                      <input
                        type="radio"
                        name="payMethod"
                        value="CARD"
                        checked={payment.method === 'CARD'}
                        onChange={() => setPayment(prev => ({ ...prev, method: 'CARD', error: null }))}
                        className="w-5 h-5 accent-amber-600"
                      />
                      <CreditCard className="w-5 h-5 text-amber-700" />
                      <span className="text-base font-semibold text-slate-900">Debit / Credit Card</span>
                    </label>

                    {payment.method === 'CARD' && (
                      <div className="ml-4 pl-4 border-l-2 border-amber-300 space-y-3">
                        <div className="bg-amber-50 border border-amber-200 rounded p-2.5 text-xs text-amber-900 font-semibold">
                          ⚠ DEMO FIELDS ONLY — Do not enter real card details
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="sm:col-span-2 space-y-1">
                            <label className="text-sm font-semibold text-slate-700">Card Number (Demo)</label>
                            <input
                              type="text"
                              value={payment.cardNumber}
                              onChange={(e) => setPayment(prev => ({ ...prev, cardNumber: e.target.value }))}
                              maxLength={19}
                              className="w-full bg-slate-50 border border-slate-300 rounded px-4 py-2.5 min-h-[44px] text-slate-900 text-base font-mono outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-sm font-semibold text-slate-700">Expiry (Demo)</label>
                            <input
                              type="text"
                              value={payment.cardExpiry}
                              onChange={(e) => setPayment(prev => ({ ...prev, cardExpiry: e.target.value }))}
                              maxLength={5}
                              className="w-full bg-slate-50 border border-slate-300 rounded px-4 py-2.5 min-h-[44px] text-slate-900 text-base font-mono outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-sm font-semibold text-slate-700">CVV (Demo)</label>
                            <input
                              type="password"
                              value={payment.cardCvv}
                              onChange={(e) => setPayment(prev => ({ ...prev, cardCvv: e.target.value }))}
                              maxLength={3}
                              className="w-full bg-slate-50 border border-slate-300 rounded px-4 py-2.5 min-h-[44px] text-slate-900 text-base font-mono outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    <label className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${payment.method === 'NET_BANKING' ? 'border-amber-500 bg-amber-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
                      <input
                        type="radio"
                        name="payMethod"
                        value="NET_BANKING"
                        checked={payment.method === 'NET_BANKING'}
                        onChange={() => setPayment(prev => ({ ...prev, method: 'NET_BANKING', error: null }))}
                        className="w-5 h-5 accent-amber-600"
                      />
                      <Landmark className="w-5 h-5 text-amber-700" />
                      <span className="text-base font-semibold text-slate-900">Net Banking</span>
                    </label>

                    {payment.method === 'NET_BANKING' && (
                      <div className="ml-4 pl-4 border-l-2 border-amber-300 space-y-2">
                        <label className="block text-sm font-semibold text-slate-700">Select Bank (Demo)</label>
                        <select
                          value={payment.bank}
                          onChange={(e) => setPayment(prev => ({ ...prev, bank: e.target.value }))}
                          className="w-full sm:w-72 bg-slate-50 border border-slate-300 rounded px-4 py-2.5 min-h-[44px] text-slate-900 text-base outline-none"
                        >
                          <option value="">— Select a Demo Bank —</option>
                          {DEMO_BANKS.map(b => <option key={b} value={b}>{b}</option>)}
                        </select>
                      </div>
                    )}
                  </div>

                  {payment.error && (
                    <div className="bg-red-50 border border-red-300 rounded-lg p-4 text-red-950 text-base flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-700 mt-0.5" />
                      <div>
                        <p className="font-semibold">Payment could not be completed.</p>
                        <p className="text-sm mt-0.5">{payment.error}</p>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleDemoPayment}
                    disabled={!payment.method || payment.processing}
                    className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold px-6 py-4 min-h-[52px] rounded transition-colors text-base sm:text-lg flex items-center justify-center gap-2.5 shadow-sm"
                  >
                    {payment.processing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Processing demo payment…</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-5 h-5" />
                        <span>Pay ₹10 — Demo</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <div className="flex items-center justify-start pt-1">
                <button
                  onClick={() => setStep(5)}
                  disabled={payment.processing || payment.success}
                  className="bg-slate-200 hover:bg-slate-300 disabled:opacity-50 text-slate-800 font-semibold px-6 py-3 min-h-[44px] rounded transition-colors text-base flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Go Back</span>
                </button>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              STEP 7: Review & Submit (With First Appeal Opt-In Checkbox)
          ══════════════════════════════════════════════════════════ */}
          {step === 7 && !submittedData && (
            <div className="bg-white border border-slate-300 rounded-lg p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="border-b border-slate-200 pb-3 space-y-1">
                <span className="text-sm font-semibold text-amber-800 uppercase tracking-wider">STEP 7 OF {STEPS.length} — FINAL REVIEW</span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Review your RTI application</h1>
                <p className="text-slate-700 text-base sm:text-lg">
                  Verify all details before submitting your demo application to the Central Public Authority.
                </p>
              </div>

              {payment.success && (
                <div className="flex items-center gap-2 text-emerald-800 bg-emerald-50 border border-emerald-300 rounded p-3 text-sm font-semibold">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  Central RTI Payment confirmed — ₹10 — {payment.transactionId}
                </div>
              )}

              <div className="bg-slate-50 border border-slate-300 rounded p-5 space-y-4 text-base text-slate-900">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-slate-600 text-sm font-semibold uppercase block">Target Central Authority</span>
                    <strong className="text-slate-900 text-lg block">{form.authority}</strong>
                    <span className="text-slate-700">{form.department} (Central Government)</span>
                  </div>
                  <button
                    onClick={() => setStep(5)}
                    className="bg-white border border-slate-300 hover:bg-slate-100 text-slate-900 font-semibold px-3 py-1.5 rounded flex items-center gap-1.5 text-sm min-h-[44px]"
                  >
                    <Edit3 className="w-4 h-4 text-amber-800" />
                    <span>Edit</span>
                  </button>
                </div>

                <hr className="border-slate-200" />

                <div>
                  <span className="text-slate-600 text-sm font-semibold uppercase block mb-1">Information Requested</span>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-900 text-base">
                    {(form.translatedQuestions.length > 0 ? form.translatedQuestions : form.questions).map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* FIRST APPEAL ASSISTANCE PREFERENCE OPT-IN */}
              <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-5 space-y-2">
                <label className="flex items-start gap-3 text-base text-slate-900 cursor-pointer font-bold">
                  <input
                    type="checkbox"
                    checked={form.firstAppealEnabled}
                    onChange={(e) => setForm(prev => ({ ...prev, firstAppealEnabled: e.target.checked }))}
                    className="w-5 h-5 accent-amber-600 rounded mt-0.5 flex-shrink-0"
                  />
                  <span>☑ Would you like us to help with a First Appeal if you don't receive a response within 30 days?</span>
                </label>
                <p className="text-xs text-amber-950 leading-relaxed pl-8">
                  If no response is recorded within the 30-day statutory response period under Section 19(1) of RTI Act 2005, this prototype will automatically prepare a First Appeal draft for your review.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-300 rounded p-5 space-y-3">
                <h2 className="text-lg font-bold text-slate-900 uppercase tracking-wider">Before you submit</h2>
                {[
                  { key: 'clearQuestions', label: 'Your questions ask for specific official records.' },
                  { key: 'correctAuthority', label: 'A Central Public Information Officer (CPIO) has been selected.' },
                  { key: 'noSensitiveInfo', label: 'No passwords or sensitive private numbers are included.' },
                ].map(item => (
                  <label key={item.key} className="flex items-start gap-3 text-base text-slate-900 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={checklist[item.key as keyof typeof checklist]}
                      onChange={(e) => setChecklist(prev => ({ ...prev, [item.key]: e.target.checked }))}
                      className="w-5 h-5 accent-amber-600 rounded mt-0.5 flex-shrink-0"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>

              <p className="text-base font-semibold text-slate-900">Your application is ready to submit.</p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(6)}
                  disabled={submitting}
                  className="bg-slate-200 hover:bg-slate-300 disabled:opacity-50 text-slate-900 font-semibold px-6 py-3 min-h-[44px] rounded transition-colors text-base flex items-center justify-center gap-2 order-2 sm:order-1"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Go Back</span>
                </button>

                <button
                  type="button"
                  onClick={handleSubmitDemo}
                  disabled={submitting || !Object.values(checklist).every(Boolean)}
                  className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold px-8 py-3.5 min-h-[48px] rounded transition-colors text-base sm:text-lg flex items-center justify-center gap-2.5 order-1 sm:order-2 shadow-sm"
                >
                  {submitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Submitting…</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Submit Demo Application</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              ACKNOWLEDGEMENT
          ══════════════════════════════════════════════════════════ */}
          {submittedData && (
            <div className="bg-white border border-emerald-300 rounded-lg p-6 sm:p-10 space-y-6 text-center shadow-sm">

              <div className="w-16 h-16 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <span className="text-sm font-semibold text-emerald-950 bg-emerald-100 px-4 py-1.5 rounded border border-emerald-300">
                  Application Submitted Successfully
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 pt-2">
                  Your Central RTI application has been recorded
                </h1>
                <p className="text-slate-700 text-base sm:text-lg max-w-lg mx-auto">
                  Your application has been recorded and submitted to the designated Central Public Information Officer.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-300 rounded-lg p-5 max-w-md mx-auto space-y-1">
                <span className="text-sm text-slate-600 font-semibold uppercase">Application Number</span>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-slate-900 tracking-wide pt-1">
                  {submittedData.ref}
                </div>
              </div>

              <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-lg divide-y divide-slate-100 text-left text-sm">
                <div className="flex items-center justify-between p-3.5 gap-3">
                  <span className="text-slate-600 font-semibold">Central Public Authority</span>
                  <span className="text-slate-900 font-bold text-right">{submittedData.dept}</span>
                </div>
                <div className="flex items-center justify-between p-3.5 gap-3">
                  <span className="text-slate-600 font-semibold">Payment</span>
                  <span className="text-emerald-800 font-bold">₹10 — Demo Successful</span>
                </div>
                <div className="flex items-center justify-between p-3.5 gap-3">
                  <span className="text-slate-600 font-semibold">First Appeal Assistance</span>
                  <span className="text-emerald-800 font-bold">{form.firstAppealEnabled ? '✓ Enabled (30 Days)' : 'Disabled'}</span>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-base text-blue-950 max-w-lg mx-auto space-y-1 text-left">
                <strong className="block font-semibold text-slate-900 text-lg">What happens next?</strong>
                <p className="text-slate-800 leading-relaxed text-sm">
                  Your application is tracked under the statutory 30-day timeline. If no response arrives within 30 days, we'll notify you and prepare a First Appeal.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3">
                <button
                  onClick={() => router.push('/dashboard')}
                  className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 text-white font-bold px-8 py-3.5 min-h-[48px] rounded transition-colors text-base sm:text-lg flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>Track My Application</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                <button
                  onClick={handleDownloadPdf}
                  className="w-full sm:w-auto bg-slate-800 hover:bg-slate-900 text-white font-semibold px-6 py-3.5 min-h-[48px] rounded transition-colors text-base flex items-center justify-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  <span>Download PDF</span>
                </button>
              </div>

            </div>
          )}

        </main>
      </div>

      {/* STATE RTI PORTALS DIRECTORY MODAL */}
      {showStateDirectory && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-xl border border-slate-300">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-lg">
                <Globe className="w-5 h-5 text-blue-700" />
                <span>Official State RTI Portals &amp; Directory</span>
              </div>
              <button
                onClick={() => setShowStateDirectory(false)}
                className="text-slate-500 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5 text-xs sm:text-sm text-amber-950">
                <strong>Why file directly on State portals?</strong> State RTI applications filed through the Central portal are rejected without refund. Filing directly on your State Government's official e-RTI portal ensures your request is processed correctly.
              </div>

              <div className="space-y-3">
                {STATE_RTI_PORTALS.map((portal, idx) => (
                  <div key={idx} className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-blue-900 uppercase block">{portal.stateName}</span>
                      <h4 className="font-bold text-slate-900 text-base">{portal.portalName}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{portal.description}</p>
                    </div>
                    <a
                      href={portal.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-blue-800 hover:bg-blue-900 text-white font-semibold px-3 py-1.5 rounded text-xs flex items-center gap-1.5 flex-shrink-0 min-h-[36px]"
                    >
                      <span>Visit Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setShowStateDirectory(false)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold px-5 py-2 rounded text-sm"
              >
                Close Directory
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default function RtiWizardPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-slate-700 text-base font-normal">Loading RTI Assistant...</div>}>
      <RtiWizardContent />
    </Suspense>
  );
}
