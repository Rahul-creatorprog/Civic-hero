import React from 'react';
import { Star, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAccessibility } from '../context/AccessibilityContext';

export default function KidHeroBanner() {
  const { kidStars, setIsReportModalOpen } = useApp();
  const { language } = useAccessibility();

  const getRank = (stars) => {
    if (stars >= 10) return { title: language === 'ta' ? 'சூப்பர் நகரக் காவலர் 🏆' : 'Master City Guardian 🏆' };
    if (stars >= 5) return { title: language === 'ta' ? 'சூப்பர் பகுதி சாரணர் 🛡️' : 'Super Neighborhood Scout 🛡️' };
    return { title: language === 'ta' ? 'இளம் சமூக ஹீரோ ⭐' : 'Junior Community Hero ⭐' };
  };

  const rank = getRank(kidStars);

  return (
    <div className="bg-gradient-to-r from-pink-50 via-purple-50 to-amber-50 border-2 border-pink-300 rounded-2xl p-4 sm:p-5 mb-6 shadow-sm">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="text-4xl sm:text-5xl animate-bounce">
            🦸‍♂️
          </div>
          <div>
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-pink-100 text-pink-700">
                {language === 'ta' ? 'இளம் ஹீரோ தளம்' : 'Civic Mission Mode'}
              </span>
              <span className="text-xs font-bold text-amber-600 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                {kidStars} {language === 'ta' ? 'நட்சத்திரங்கள்' : 'Stars Earned'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
              {language === 'ta' ? `வணக்கம், ${rank.title}!` : `Welcome, ${rank.title}!`}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {language === 'ta'
                ? 'உடைந்த ஊஞ்சல், தண்ணீர் கசிவு அல்லது இருட்டான தெருவைப் பார்த்தால் தமிழ்/ஆங்கிலத்தில் பேசி புகார் செய்யுங்கள்!'
                : 'Found a broken swing, open water pipe, or dark street? Speak in Tamil or English to alert city helpers!'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsReportModalOpen(true)}
            className="px-4 py-2.5 rounded-xl font-extrabold text-white bg-gradient-to-r from-pink-500 to-purple-600 shadow-md hover:shadow-lg transition transform hover:scale-105 active:scale-95 text-xs sm:text-sm flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-yellow-300" />
            <span>{language === 'ta' ? 'புகார் செய்! (+1 ⭐)' : 'Spot & Report! (+1 ⭐)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
