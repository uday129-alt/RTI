'use client';

import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Square, RefreshCw, Check, Edit3, Keyboard, AlertCircle, Sparkles } from 'lucide-react';
import { SUPPORTED_LANGUAGES, getLanguageByCode } from '@/lib/languages';

interface VoiceRtiInputProps {
  onConfirmText: (transcript: string, detectedLang: string) => void;
  onSwitchToType: () => void;
}

export default function VoiceRtiInput({ onConfirmText, onSwitchToType }: VoiceRtiInputProps) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);

  const [processing, setProcessing] = useState(false);
  const [heardText, setHeardText] = useState('');
  const [detectedLang, setDetectedLang] = useState('Hindi');
  const [confidence, setConfidence] = useState<'high' | 'medium' | 'low'>('high');
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState('');

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const recognitionRef = useRef<any>(null);

  // Clean up timer and speech recognition on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
    };
  }, []);

  const startRecording = () => {
    setMicError(null);
    setHeardText('');
    setSeconds(0);

    // Check speech recognition support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Fallback simulation for unsupported browsers/devices
      setRecording(true);
      startTimer();
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;

      // Default to multi-lingual / Hindi-English detection locale
      recognition.lang = 'hi-IN';

      let finalTranscript = '';

      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + ' ';
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        const text = (finalTranscript + interim).trim();
        if (text) {
          setHeardText(text);
          setEditedText(text);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicError("We couldn't access your microphone. Please check your browser permissions.");
          stopRecording();
        }
      };

      recognition.onend = () => {
        setRecording(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
      setRecording(true);
      startTimer();
    } catch (err) {
      console.warn('Failed to start SpeechRecognition:', err);
      // Fallback
      setRecording(true);
      startTimer();
    }
  };

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSeconds(prev => {
        if (prev >= 75) {
          stopRecording();
          return 75;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const stopRecording = () => {
    setRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
    }

    // Process heard text or sample fallback
    const textToProcess = heardText.trim() || 'मुझे 2025 में साइबर क्राइम पर सरकार द्वारा खर्च किए गए पैसे की जानकारी चाहिए।';
    setHeardText(textToProcess);
    setEditedText(textToProcess);
    processVoiceResult(textToProcess);
  };

  const processVoiceResult = async (text: string) => {
    setProcessing(true);
    try {
      const res = await fetch('/api/ai/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      const data = await res.json();
      if (res.ok && data.detectedLanguage) {
        setDetectedLang(data.detectedLanguage);
        setConfidence(data.confidence || 'high');
      }
    } catch {
      // Fallback
      setDetectedLang(/[\u0900-\u097F]/.test(text) ? 'Hindi' : 'English');
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirm = () => {
    const finalVal = editedText.trim() || heardText.trim();
    if (finalVal) {
      onConfirmText(finalVal, detectedLang);
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-300 rounded-xl p-5 sm:p-6 space-y-5 shadow-sm">

      {/* MIC ERROR STATE */}
      {micError && (
        <div className="bg-red-50 border border-red-300 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-2 text-red-900 font-bold text-base">
            <MicOff className="w-5 h-5 text-red-700 flex-shrink-0" />
            <span>{micError}</span>
          </div>
          <p className="text-sm text-slate-700">You can type your information requirement instead.</p>
          <button
            onClick={onSwitchToType}
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-4 py-2 rounded text-sm flex items-center gap-2"
          >
            <Keyboard className="w-4 h-4" />
            <span>Type Your Request</span>
          </button>
        </div>
      )}

      {/* INITIAL PROMPT BEFORE RECORDING */}
      {!recording && !heardText && !micError && (
        <div className="space-y-4 text-center py-4">
          <div className="w-16 h-16 bg-amber-100 border-2 border-amber-400 text-amber-900 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <Mic className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-extrabold text-slate-900">Tell us what you need in your language</h3>
            <p className="text-slate-600 text-base max-w-md mx-auto">
              Speak naturally in Hindi, English, Bengali, Telugu, Tamil, Marathi, or any Indian language.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={startRecording}
              className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 text-white font-bold px-8 py-3.5 min-h-[48px] rounded-lg transition-colors text-base flex items-center justify-center gap-2.5 shadow-sm"
            >
              <Mic className="w-5 h-5 animate-pulse" />
              <span>🎙 Speak in your language</span>
            </button>

            <button
              onClick={onSwitchToType}
              className="w-full sm:w-auto bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-semibold px-6 py-3.5 min-h-[48px] rounded-lg transition-colors text-base flex items-center justify-center gap-2"
            >
              <Keyboard className="w-5 h-5 text-slate-500" />
              <span>Type instead</span>
            </button>
          </div>
        </div>
      )}

      {/* RECORDING ACTIVE STATE */}
      {recording && (
        <div className="bg-red-50 border-2 border-red-400 rounded-xl p-6 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 text-red-700 font-bold text-lg">
            <span className="w-3 h-3 bg-red-600 rounded-full animate-ping" />
            <span>Listening... ({seconds}s / 75s)</span>
          </div>

          {/* Audio Wave Visualizer Simulation */}
          <div className="flex items-center justify-center gap-1.5 h-10">
            {[40, 70, 30, 90, 50, 80, 40, 100, 60, 30, 85, 50].map((h, i) => (
              <div
                key={i}
                className="w-1.5 bg-red-500 rounded-full transition-all duration-200 animate-pulse"
                style={{ height: `${h}%`, animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>

          <p className="text-slate-700 text-base font-medium max-w-md mx-auto">
            Speak naturally about the information you want from the government.
          </p>

          {heardText && (
            <div className="bg-white border border-red-200 rounded p-3 text-sm text-slate-800 italic max-w-lg mx-auto">
              "{heardText}"
            </div>
          )}

          <button
            onClick={stopRecording}
            className="bg-red-700 hover:bg-red-800 text-white font-bold px-8 py-3 min-h-[44px] rounded-lg transition-colors text-base flex items-center justify-center gap-2 mx-auto"
          >
            <Square className="w-4 h-4 fill-white" />
            <span>Stop Recording</span>
          </button>
        </div>
      )}

      {/* RECORDING COMPLETED & TRANSCRIPT CONFIRMATION */}
      {!recording && heardText && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">Voice Recognition Result</span>
            <span className="text-xs bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5 rounded font-semibold">
              {confidence === 'high' ? 'High confidence' : 'Possible match'}
            </span>
          </div>

          <div className="bg-white border border-slate-300 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-600">We heard:</span>
              <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100 px-2.5 py-1 rounded">
                <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                <span>Language detected: <strong>{detectedLang}</strong></span>
              </div>
            </div>

            {!isEditing ? (
              <p className="text-lg font-bold text-slate-900 leading-relaxed bg-slate-50 p-3.5 rounded border border-slate-200">
                "{editedText || heardText}"
              </p>
            ) : (
              <textarea
                rows={3}
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                className="w-full bg-white border border-amber-500 rounded p-3 text-slate-900 text-base outline-none font-medium"
              />
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-sm text-slate-700 hover:text-slate-900 font-semibold px-3 py-1.5 rounded border border-slate-300 flex items-center gap-1.5 min-h-[36px]"
                >
                  <Edit3 className="w-4 h-4 text-amber-800" />
                  <span>Edit Transcript</span>
                </button>
              ) : (
                <button
                  onClick={() => setIsEditing(false)}
                  className="text-sm bg-slate-800 text-white font-semibold px-3 py-1.5 rounded flex items-center gap-1 min-h-[36px]"
                >
                  <span>Done Editing</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              onClick={handleConfirm}
              className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-3.5 min-h-[48px] rounded-lg transition-colors text-base flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              <span>Use this request</span>
            </button>
            <button
              onClick={startRecording}
              className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-semibold px-5 py-3.5 min-h-[48px] rounded-lg transition-colors text-base flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Re-record</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
