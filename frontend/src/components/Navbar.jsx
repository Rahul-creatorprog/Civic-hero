import React from 'react';
import { PlusCircle, ShieldCheck, UserCheck, Star, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAccessibility } from '../context/AccessibilityContext';

export default function Navbar() {
  const { activePortal, navigatePortal, setIsReportModalOpen, kidStars } = useApp();
  const { kidMode, elderMode, t } = useAccessibility();

  const handleOpenReport = () => {
    if (activePortal === 'citizen') {
      setIsReportModalOpen(true);
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Brand / Logo */}
        <button
          type="button"
          onClick={() => navigatePortal('citizen')}
          className="flex items-center gap-3 text-left"
        >
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shadow-md transition-transform hover:scale-105 ${
            activePortal === 'authority'
              ? 'bg-gradient-to-tr from-indigo-700 to-slate-800 text-white'
              : kidMode
              ? 'bg-gradient-to-tr from-pink-500 to-yellow-400 text-white'
              : 'bg-gradient-to-tr from-sky-600 to-indigo-600 text-white'
          }`}>
            {activePortal === 'authority' ? '🏛️' : kidMode ? '🦸' : '🏙️'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`font-extrabold tracking-tight text-slate-900 ${
                kidMode && activePortal === 'citizen' ? 'text-xl sm:text-2xl text-pink-600' : 'text-xl sm:text-2xl'
              }`}>
                {kidMode && activePortal === 'citizen' ? t.brandKidName : t.brandName}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border hidden md:inline-block ${
                activePortal === 'authority'
                  ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
                  : 'bg-sky-100 text-sky-800 border-sky-200'
              }`}>
                {activePortal === 'authority' ? t.authorityPortal : t.citizenPortal}
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden lg:block">
              {activePortal === 'authority'
                ? t.authModeBadge
                : elderMode
                ? t.elderTagline
                : kidMode
                ? t.kidTagline
                : t.tagline}
            </p>
          </div>
        </button>

        {/* Dedicated Two-Page Navigation: Citizen Portal vs Authority Portal */}
        <nav
          aria-label="Portal Navigation"
          className="flex items-center bg-slate-100 p-1 rounded-2xl border-2 border-slate-200 shadow-inner"
        >
          <button
            type="button"
            onClick={() => navigatePortal('citizen')}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activePortal === 'citizen'
                ? 'bg-white text-sky-700 shadow-md ring-1 ring-sky-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-4 h-4 shrink-0" />
            <span>{t.citizenPortal}</span>
          </button>

          <button
            type="button"
            onClick={() => navigatePortal('authority')}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activePortal === 'authority'
                ? 'bg-indigo-600 text-white shadow-md ring-1 ring-indigo-400'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{t.authorityPortal}</span>
            {activePortal === 'authority' && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            )}
          </button>
        </nav>

        {/* Right Controls: Citizens upload issues; Authorities view & assign workers */}
        <div className="flex items-center gap-2 sm:gap-3">
          {activePortal === 'citizen' ? (
            <>
              <div
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  kidMode
                    ? 'bg-yellow-100 text-yellow-900 border-2 border-yellow-400 shadow-sm'
                    : 'bg-amber-50 text-amber-800 border border-amber-200 hidden xl:flex'
                }`}
                title="Earned stars for community reports!"
              >
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-400" />
                <span>{kidStars} {t.civicStars}</span>
              </div>

              <button
                type="button"
                onClick={handleOpenReport}
                className={`flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl font-bold shadow-lg transition transform hover:-translate-y-0.5 active:translate-y-0 ${
                  kidMode
                    ? 'bg-gradient-to-r from-pink-500 to-amber-500 text-white shadow-pink-200 text-sm'
                    : elderMode
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white text-base ring-4 ring-emerald-100'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200 text-xs sm:text-sm'
                }`}
              >
                <PlusCircle className={elderMode ? 'w-5 h-5' : 'w-4 h-4 sm:w-5 sm:h-5'} />
                <span>
                  {kidMode ? t.reportSpotKid : elderMode ? t.reportProblemElder : t.reportIssue}
                </span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-50 text-indigo-900 border border-indigo-200 text-xs font-bold">
              <Wrench className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>{t.authModeBadge}</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
