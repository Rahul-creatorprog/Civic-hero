import React, { useState, useRef } from 'react';
import { Search, Mic, MicOff, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { createSpeechRecognizer, isSpeechRecognitionSupported } from '../utils/speech';

export default function TrackCodeSearch() {
  const { searchQuery, setSearchQuery, issues, setSelectedIssue } = useApp();
  const { voiceLang, setVoiceLang, t } = useAccessibility();
  const [isListening, setIsListening] = useState(false);
  const recognizerRef = useRef(null);

  const handleVoiceSearch = () => {
    if (isListening) {
      if (recognizerRef.current) {
        try { recognizerRef.current.stop(); } catch (e) {}
      }
      setIsListening(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      alert('Voice dictation is supported in modern Chrome, Edge, and Safari browsers.');
      return;
    }

    setIsListening(true);
    const recognizer = createSpeechRecognizer({
      lang: voiceLang,
      continuous: false,
      onInterim: (liveText) => {
        setSearchQuery(liveText);
      },
      onResult: (finalChunk) => {
        setSearchQuery(finalChunk);
      },
      onError: () => {
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
      }
    });

    if (recognizer) {
      recognizerRef.current = recognizer;
      recognizer.start();
    }
  };

  const handleDirectCodeLookup = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const trimmed = searchQuery.trim().toLowerCase();
    const found = issues.find(i => i.id.toLowerCase() === trimmed);
    if (found) {
      setSelectedIssue(found);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 mb-6 shadow-xs">
      <form onSubmit={handleDirectCodeLookup} className="flex flex-col sm:flex-row items-center gap-2">
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-10 pr-28 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition"
          />

          {/* Voice Language Pill + Microphone inside Search Bar */}
          <div className="absolute inset-y-0 right-0 pr-2 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setVoiceLang(voiceLang === 'ta' ? 'en' : 'ta')}
              className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border transition ${
                voiceLang === 'ta'
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  : 'bg-sky-100 text-sky-800 border-sky-300'
              }`}
              title="Switch voice search language between Tamil and English"
            >
              {voiceLang === 'ta' ? 'தமிழ்' : 'EN'}
            </button>

            <button
              type="button"
              onClick={handleVoiceSearch}
              className={`p-1.5 rounded-lg transition ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'text-slate-500 hover:text-sky-600 hover:bg-slate-200/70'
              }`}
              title="Speak in Tamil or English to search"
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full sm:w-auto px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-1.5 shadow-sm shrink-0"
        >
          <span>{t.trackAction}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </form>
      {isListening && (
        <p className="text-xs text-red-600 font-semibold mt-1.5 flex items-center gap-1.5 animate-pulse">
          <span className="w-2 h-2 rounded-full bg-red-600 inline-block"></span>
          <span>
            {t.listeningVoice} {voiceLang === 'ta' ? 'தமிழ் (Tamil)' : 'English'}
          </span>
        </p>
      )}
    </div>
  );
}
