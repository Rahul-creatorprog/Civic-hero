import React from 'react';
import { Volume2, ArrowRight } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { useApp } from '../context/AppContext';

export default function ElderHelperBanner() {
  const { readAloud, isSpeaking, language } = useAccessibility();
  const { setIsReportModalOpen } = useApp();

  const handleReadGuide = () => {
    if (language === 'ta') {
      readAloud(
        'மூத்த குடிமக்கள் எளிய வழிகாட்டி. படி 1: உடைந்த சாலை, தெருவிளக்கு அல்லது குடிநீர் பிரச்சனையைத் தேர்வு செய்யுங்கள். படி 2: மைக் பொத்தானை அழுத்தி தமிழில் பேசுங்கள் — உங்கள் குரல் திரையில் உடனே காட்டப்படும். படி 3: அதிகாரிகளின் நடவடிக்கையைப் பாருங்கள்.',
        'ta'
      );
    } else {
      readAloud(
        'Senior Citizen Help Guide. Step 1: Click the big green button to report a problem. Step 2: Speak in Tamil or English using the microphone — your spoken words appear immediately. Step 3: Track municipal repairs and see completion photos right here.',
        'en'
      );
    }
  };

  return (
    <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 sm:p-6 mb-6 shadow-sm">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl">👵👴</span>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-amber-950">
                {language === 'ta'
                  ? 'மூத்த குடிமக்கள் எளிய புகார் வழிகாட்டி'
                  : 'Senior Citizen Easy Reporting Guide (தமிழ் & English)'}
              </h2>
              <p className="text-sm text-amber-800 font-medium">
                {language === 'ta'
                  ? 'தட்டச்சு செய்யத் தேவையில்லை — தமிழில் அல்லது ஆங்கிலத்தில் பேசியே புகார் செய்யலாம்.'
                  : 'No complicated forms. Speak in Tamil or English using your microphone.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <div className="bg-white/90 border border-amber-200 rounded-xl p-3 flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-amber-500 text-white font-extrabold flex items-center justify-center text-sm shrink-0">
                1
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-800">
                {language === 'ta' ? 'என்ன பிரச்சனை எனத் தேர்வு செய்' : 'Pick what is broken (Pothole, Light, Water)'}
              </span>
            </div>

            <div className="bg-white/90 border border-amber-200 rounded-xl p-3 flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-amber-500 text-white font-extrabold flex items-center justify-center text-sm shrink-0">
                2
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-800">
                {language === 'ta' ? 'தமிழ் / English-ல் பேசுங்கள்' : 'Speak in Tamil or English'}
              </span>
            </div>

            <div className="bg-white/90 border border-amber-200 rounded-xl p-3 flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-amber-500 text-white font-extrabold flex items-center justify-center text-sm shrink-0">
                3
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-800">
                {language === 'ta' ? 'சரிசெய்த படங்களைப் பாருங்கள்' : 'Track status & see repair photos'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex sm:flex-col gap-2 shrink-0 w-full lg:w-auto">
          <button
            onClick={handleReadGuide}
            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold text-sm transition"
          >
            <Volume2 className="w-4 h-4 text-amber-900" />
            <span>{isSpeaking ? (language === 'ta' ? 'கேட்கிறது...' : 'Listening...') : (language === 'ta' ? 'வழிகாட்டியைக் கேட்க' : 'Hear Guide Aloud')}</span>
          </button>

          <button
            onClick={() => setIsReportModalOpen(true)}
            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm sm:text-base shadow-md transition"
          >
            <span>{language === 'ta' ? 'எளிய புகார் தொடங்கு' : 'Start Easy Report'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
