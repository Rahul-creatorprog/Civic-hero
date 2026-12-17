import React, { useState, useRef, useEffect } from 'react';
import {
  X, Mic, MicOff, Camera, MapPin, ArrowRight, ArrowLeft,
  Sparkles, Volume2, Upload, Languages, CheckCircle2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { createSpeechRecognizer, isSpeechRecognitionSupported, containsTamil } from '../utils/speech';

export default function ReportModal() {
  const { isReportModalOpen, setIsReportModalOpen, createIssue } = useApp();
  const { elderMode, kidMode, readAloud, language, voiceLang, setVoiceLang, t } = useAccessibility();

  const [step, setStep] = useState(1); // 1: Category, 2: Details & Bilingual Voice, 3: Location & Submit
  const [category, setCategory] = useState('');
  const [categoryIcon, setCategoryIcon] = useState('');
  const [title, setTitle] = useState('');
  const [titleTouched, setTitleTouched] = useState(false);
  const [description, setDescription] = useState('');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [photo, setPhoto] = useState('');
  const [address, setAddress] = useState('');
  const [urgency, setUrgency] = useState('Medium');
  const [reporterName, setReporterName] = useState('');
  const [reporterType, setReporterType] = useState(() => (kidMode ? 'kid' : elderMode ? 'elder' : 'citizen'));

  // 'none' | 'description' | 'title' | 'address'
  const [recordingTarget, setRecordingTarget] = useState('none');
  const [voiceError, setVoiceError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdResult, setCreatedResult] = useState(null);

  const recognizerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recognizerRef.current) {
        try {
          recognizerRef.current.stop();
        } catch (e) {}
      }
    };
  }, []);

  if (!isReportModalOpen) return null;

  const categories = [
    { name: 'Roads & Potholes', icon: '🚧', descEn: 'Broken street, big pothole, uneven curb', descTa: 'சாலை குழி, உடைந்த நடைபாதை' },
    { name: 'Street Lighting & Electricity', icon: '💡', descEn: 'Dark street, flickering light, hanging wire', descTa: 'தெருவிளக்கு எரியவில்லை, மின்கம்பி' },
    { name: 'Water Supply & Leakage', icon: '💧', descEn: 'Broken pipe, leaking water, blocked drain', descTa: 'குடிநீர் குழாய் உடைப்பு, தண்ணீர் கசிவு' },
    { name: 'Sanitation & Waste', icon: '🗑️', descEn: 'Overflowing dustbin, garbage pile, litter', descTa: 'குப்பைத் தொட்டி நிரம்பி வழிகிறது' },
    { name: 'Parks & Playgrounds', icon: '🛝', descEn: 'Broken swing, unsafe slide, park fence', descTa: 'பூங்கா ஊஞ்சல் பழுது, விளையாட்டு இடம்' },
    { name: 'Public Safety & Obstructions', icon: '⚠️', descEn: 'Fallen tree branch, open manhole, hazard', descTa: 'மரக்கிளை முறிவு, திறந்த கால்வாய்' },
  ];

  const samplePhotos = {
    'Roads & Potholes': 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
    'Street Lighting & Electricity': 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=800&q=80',
    'Water Supply & Leakage': 'https://images.unsplash.com/photo-1527066579998-dbbae57f45ce?auto=format&fit=crop&w=800&q=80',
    'Sanitation & Waste': 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
    'Parks & Playgrounds': 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=800&q=80',
    'Public Safety & Obstructions': 'https://images.unsplash.com/photo-1541888946425-d0fbb186f5f7?auto=format&fit=crop&w=800&q=80',
  };

  const handleSelectCategory = (cat) => {
    setCategory(cat.name);
    setCategoryIcon(cat.icon);
    if (!photo) {
      setPhoto(samplePhotos[cat.name] || samplePhotos['Roads & Potholes']);
    }
    setStep(2);
  };

  const stopActiveVoice = () => {
    if (recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch (e) {}
      recognizerRef.current = null;
    }
    setRecordingTarget('none');
  };

  const startVoiceFor = (target) => {
    setVoiceError('');
    if (recordingTarget === target) {
      stopActiveVoice();
      return;
    }

    stopActiveVoice();

    if (!isSpeechRecognitionSupported()) {
      setVoiceError(
        voiceLang === 'ta'
          ? 'இந்த உலாவியில் குரல் பதிவு ஆதரவு இல்லை. Chrome அல்லது Edge உலாவியைப் பயன்படுத்தவும்.'
          : 'Voice dictation requires Chrome, Edge, or Safari with microphone access.'
      );
      return;
    }

    setLiveTranscript('');
    setRecordingTarget(target);

    const existingDesc = description.trim();
    const existingAddr = address.trim();
    const existingTitle = title.trim();

    const recognizer = createSpeechRecognizer({
      lang: voiceLang,
      continuous: true,
      onInterim: (liveText) => {
        setLiveTranscript(liveText);
        if (target === 'description') {
          const combined = existingDesc ? `${existingDesc} ${liveText}`.trim() : liveText;
          setDescription(combined);
          if (!titleTouched && liveText.trim()) {
            const snippet = liveText.trim().slice(0, 80);
            setTitle(snippet);
          }
        } else if (target === 'title') {
          setTitleTouched(true);
          setTitle(existingTitle ? `${existingTitle} ${liveText}`.trim() : liveText);
        } else if (target === 'address') {
          setAddress(existingAddr ? `${existingAddr} ${liveText}`.trim() : liveText);
        }
      },
      onResult: (_chunk, fullFinal) => {
        if (target === 'description' && !titleTouched && fullFinal) {
          setTitle(fullFinal.slice(0, 80));
        }
      },
      onError: (err) => {
        const msg =
          err?.error === 'not-allowed'
            ? voiceLang === 'ta'
              ? 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. உலாவியில் Mic அனுமதி வழங்கவும்.'
              : 'Microphone permission denied. Please allow microphone access in your browser.'
            : voiceLang === 'ta'
            ? 'குரல் பதிவில் சிறிய பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.'
            : 'Voice capture stopped or no speech heard. Please try again.';
        setVoiceError(msg);
        setRecordingTarget('none');
      },
      onEnd: () => {
        setRecordingTarget('none');
      }
    });

    if (recognizer) {
      recognizerRef.current = recognizer;
      try {
        recognizer.start();
      } catch (e) {
        setRecordingTarget('none');
      }
    }
  };

  // Photo Upload
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Auto-detect location
  const handleDetectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setAddress(
            voiceLang === 'ta' || language === 'ta'
              ? `அருகில் ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)} (தற்போதைய GPS இடம்)`
              : `Near ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)} (Current GPS location)`
          );
        },
        () => {
          setAddress(language === 'ta' ? 'மெயின் ரோடு, வார்டு 4' : 'Main Street, Ward 4, Neighborhood Center');
        }
      );
    } else {
      setAddress(language === 'ta' ? 'மெயின் ரோடு, வார்டு 4' : 'Main Street, Ward 4, Neighborhood Center');
    }
  };

  // Submit Issue
  const handleSubmit = async (e) => {
    e.preventDefault();
    stopActiveVoice();
    if (!category) {
      setStep(1);
      return;
    }

    const finalDesc = description.trim() || (voiceLang === 'ta' ? 'குடிமகனால் புகார் அளிக்கப்பட்டது.' : 'Reported by local resident for municipal repair.');
    const fallbackTitle =
      title.trim() ||
      (description.trim() ? description.trim().slice(0, 75) : `${t.categories[category] || category}`);

    const detectedLang = containsTamil(fallbackTitle + ' ' + finalDesc) ? 'ta' : voiceLang;

    setSubmitting(true);
    const newIssue = await createIssue({
      title: fallbackTitle,
      description: finalDesc,
      language: detectedLang,
      category,
      categoryIcon,
      urgency,
      location: {
        address: address.trim() || (detectedLang === 'ta' ? 'உள்ளூர் தெரு, வார்டு 4' : 'Community Area, Ward 4'),
        lat: 12.9716 + (Math.random() - 0.5) * 0.02,
        lng: 77.5946 + (Math.random() - 0.5) * 0.02
      },
      reporter: {
        name:
          reporterName.trim() ||
          (reporterType === 'kid'
            ? detectedLang === 'ta'
              ? 'இளம் ஹீரோ'
              : 'Junior Hero'
            : reporterType === 'elder'
            ? detectedLang === 'ta'
              ? 'மூத்த குடிமகன்'
              : 'Community Elder'
            : detectedLang === 'ta'
            ? 'குடிமகன்'
            : 'Active Citizen'),
        type: reporterType,
        badge: reporterType === 'kid' ? 'Junior Civic Hero ⭐' : reporterType === 'elder' ? 'Community Elder' : 'Active Citizen'
      },
      photo: photo || samplePhotos[category] || samplePhotos['Roads & Potholes']
    });

    setSubmitting(false);
    if (newIssue) {
      setCreatedResult(newIssue);
      if (detectedLang === 'ta' || language === 'ta') {
        readAloud(`நன்றி! உங்கள் புகார் வெற்றிகரமாக பதிவு செய்யப்பட்டது. உங்கள் புகார் எண் ${newIssue.id}.`, 'ta');
      } else {
        readAloud(`Great job! Your problem has been reported successfully with tracking code ${newIssue.id}. Municipal authorities have been notified.`, 'en');
      }
    }
  };

  const handleClose = () => {
    stopActiveVoice();
    setIsReportModalOpen(false);
    setCreatedResult(null);
    setStep(1);
    setTitle('');
    setTitleTouched(false);
    setDescription('');
    setLiveTranscript('');
    setAddress('');
    setPhoto('');
    setVoiceError('');
  };

  const VoiceLangSelector = () => (
    <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <Languages className="w-4 h-4 text-sky-700 shrink-0" />
        <span className="text-xs font-bold text-sky-950">{t.voiceLanguageLabel}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            stopActiveVoice();
            setVoiceLang('ta');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
            voiceLang === 'ta'
              ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-300'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          🎙️ தமிழ் (Tamil)
        </button>
        <button
          type="button"
          onClick={() => {
            stopActiveVoice();
            setVoiceLang('en');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
            voiceLang === 'en'
              ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-300'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          🎙️ English
        </button>
      </div>
    </div>
  );

  return (
    <div role="dialog" aria-modal="true" aria-label="Report Community Issue" className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className={`font-extrabold text-slate-900 ${kidMode ? 'text-xl text-pink-600' : 'text-lg'}`}>
              {kidMode ? t.reportSpotKid : elderMode ? t.reportProblemElder : t.reportIssue}
            </h3>
            <p className="text-xs text-slate-500">
              {createdResult ? 'Action Initiated' : `Step ${step} / 3 • தமிழ் & English Voice Supported`}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-full hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto">
          {createdResult ? (
            /* Success Confirmation Screen */
            <div className="text-center py-6 space-y-4">
              <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-4xl shadow-inner animate-bounce">
                ✅
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full">
                  Submitted! / பதிவு செய்யப்பட்டது!
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 mt-2">
                  {t.thankYouTitle}
                </h3>
                <p className="text-sm font-semibold text-slate-700 mt-1">
                  {createdResult.title}
                </p>
              </div>

              <div className="bg-slate-900 text-white p-4 rounded-2xl max-w-sm mx-auto shadow-md">
                <span className="text-xs text-slate-400 block uppercase tracking-wider font-semibold">
                  {t.yourTrackingId}
                </span>
                <span className="text-2xl font-mono font-extrabold tracking-widest text-emerald-400 block mt-1">
                  {createdResult.id}
                </span>
              </div>

              <button
                onClick={handleClose}
                className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg transition"
              >
                {t.doneViewFeed}
              </button>
            </div>
          ) : (
            <div>
              {/* Step 1: Pick Category */}
              {step === 1 && (
                <div className="space-y-4">
                  <div className="text-center sm:text-left">
                    <h4 className="text-base sm:text-lg font-bold text-slate-900">
                      {t.step1Title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-500">
                      {t.step1Sub}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {categories.map((cat) => (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => handleSelectCategory(cat)}
                        className={`p-4 rounded-2xl border text-left flex items-start gap-3.5 transition-all hover:border-sky-500 hover:shadow-md ${
                          category === cat.name
                            ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-300'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span className="text-3xl p-2 bg-slate-100 rounded-xl shrink-0">
                          {cat.icon}
                        </span>
                        <div>
                          <p className="font-bold text-sm text-slate-900">
                            {t.categories[cat.name] || cat.name}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {language === 'ta' ? cat.descTa : cat.descEn}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Details, Bilingual Voice (Tamil & English) & Photo */}
              {step === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-base sm:text-lg font-bold text-slate-900">
                        {t.step2Title}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {categoryIcon} {t.categories[category] || category}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        stopActiveVoice();
                        setStep(1);
                      }}
                      className="text-xs text-sky-600 hover:text-sky-700 font-semibold"
                    >
                      {t.changeCategory}
                    </button>
                  </div>

                  {/* Bilingual Voice Language Switcher */}
                  <VoiceLangSelector />

                  {/* Big Elder-Friendly One-Tap Voice Capture Card */}
                  <div className={`rounded-2xl p-4 border-2 transition ${
                    recordingTarget === 'description'
                      ? 'bg-red-50 border-red-400 shadow-md'
                      : 'bg-emerald-50/70 border-emerald-200'
                  }`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">
                          {voiceLang === 'ta'
                            ? '🎙️ உங்கள் பிரச்சனையை தமிழில் பேசுங்கள் — திரையில் உடனே காட்டப்படும்'
                            : '🎙️ Speak your problem in English — it displays live below'}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {voiceLang === 'ta'
                            ? 'எ.கா: "எங்கள் தெருவில் பெரிய குழி உள்ளது, சரிசெய்யவும்"'
                            : 'e.g., "There is a deep pothole near the school gate"'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => startVoiceFor('description')}
                        className={`px-4 py-2.5 rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 shadow-sm transition ${
                          recordingTarget === 'description'
                            ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        {recordingTarget === 'description' ? (
                          <>
                            <MicOff className="w-4 h-4" />
                            <span>{t.stopSpeakingBtn}</span>
                          </>
                        ) : (
                          <>
                            <Mic className="w-4 h-4" />
                            <span>{voiceLang === 'ta' ? 'தமிழில் பேசு (Speak Tamil)' : 'Speak English'}</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Live / Spoken Output Display Box */}
                    {(liveTranscript || description) && (
                      <div className="mt-3 bg-white border border-emerald-300 rounded-xl p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{t.spokenTextPreview}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => readAloud(description || liveTranscript, voiceLang)}
                            className="flex items-center gap-1 text-xs font-bold text-sky-700 hover:text-sky-900 bg-sky-50 px-2.5 py-1 rounded-lg"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>{t.listenBack}</span>
                          </button>
                        </div>
                        <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
                          {description || liveTranscript}
                        </p>
                      </div>
                    )}

                    {voiceError && (
                      <p className="text-xs text-red-700 font-semibold mt-2 bg-red-100 px-3 py-1.5 rounded-lg">
                        {voiceError}
                      </p>
                    )}
                  </div>

                  {/* Title (with optional dedicated mic) */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        {t.problemTitleLabel}
                      </label>
                      <button
                        type="button"
                        onClick={() => startVoiceFor('title')}
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                          recordingTarget === 'title'
                            ? 'bg-red-500 text-white animate-pulse'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        <Mic className="w-3 h-3" />
                        <span>{recordingTarget === 'title' ? 'Stop' : voiceLang === 'ta' ? 'தமிழில் தலைப்பு' : 'Voice Title'}</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => {
                        setTitleTouched(true);
                        setTitle(e.target.value);
                      }}
                      placeholder={
                        voiceLang === 'ta'
                          ? 'எ.கா. தெருவிளக்கு எரியவில்லை / சாலையில் பெரிய குழி'
                          : 'e.g. Deep pothole near crossing (auto-filled when you speak)'
                      }
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  {/* Editable Description Box */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      {t.descriptionLabel}
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={
                        voiceLang === 'ta'
                          ? 'மேலே உள்ள மைக் பொத்தானை அழுத்தி தமிழில் பேசவும் அல்லது இங்கே தட்டச்சு செய்யவும்...'
                          : 'Your spoken Tamil or English problem appears here automatically — or you can type here...'
                      }
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  {/* Photo Preview & Upload */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      {t.photoLabel}
                    </label>
                    <div className="flex items-center gap-4">
                      {photo ? (
                        <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-slate-200 shrink-0">
                          <img src={photo} alt="Preview" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setPhoto('')}
                            className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="w-24 h-24 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 shrink-0">
                          <Camera className="w-6 h-6" />
                          <span className="text-[10px] mt-1">No Photo</span>
                        </div>
                      )}

                      <div className="flex-1 space-y-2">
                        <label className="inline-flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer transition">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{t.uploadPhoto}</span>
                          <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Reporter Identity */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        {t.yourNameLabel}
                      </label>
                      <input
                        type="text"
                        value={reporterName}
                        onChange={(e) => setReporterName(e.target.value)}
                        placeholder={voiceLang === 'ta' ? 'எ.கா. ராமசாமி / கவிதா' : 'e.g. Leo (Age 9) or Grandpa Joe'}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        {t.reportingAsLabel}
                      </label>
                      <select
                        value={reporterType}
                        onChange={(e) => setReporterType(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                      >
                        <option value="citizen">{t.activeCitizens} 👤</option>
                        <option value="elder">{t.seniorCitizens}</option>
                        <option value="kid">{t.juniorHeroes}</option>
                      </select>
                    </div>
                  </div>

                  {/* Step Buttons */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => {
                        stopActiveVoice();
                        setStep(1);
                      }}
                      className="px-4 py-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>{t.back}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopActiveVoice();
                        setStep(3);
                      }}
                      className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md flex items-center gap-1.5"
                    >
                      <span>{t.nextLocation}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Location & Urgency */}
              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-base sm:text-lg font-bold text-slate-900">
                      {t.step3Title}
                    </h4>
                  </div>

                  <VoiceLangSelector />

                  {/* Location Address with Voice + GPS */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        {t.streetAddressLabel}
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startVoiceFor('address')}
                          className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${
                            recordingTarget === 'address'
                              ? 'bg-red-500 text-white animate-pulse'
                              : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          }`}
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>{recordingTarget === 'address' ? t.stopSpeakingBtn : t.speakAddress}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleDetectLocation}
                          className="text-xs font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1 bg-sky-50 px-2.5 py-1 rounded-full"
                        >
                          <MapPin className="w-3.5 h-3.5 text-rose-500" />
                          <span>{t.useMyGps}</span>
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={
                        voiceLang === 'ta'
                          ? 'எ.கா. காந்தி தெரு, பள்ளி அருகில், வார்டு 5'
                          : 'e.g. Corner of 4th Ave & Oak Street, Ward 5'
                      }
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  {/* Urgency Level */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      {t.urgencyLabel}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: language === 'ta' ? 'சாதாரணம்' : 'Normal', value: 'Low', desc: language === 'ta' ? 'வழக்கமான பணி' : 'Can be scheduled' },
                        { label: language === 'ta' ? 'நடுத்தரம்' : 'Moderate', value: 'Medium', desc: language === 'ta' ? 'விரைவில் தேவை' : 'Needs attention soon' },
                        { label: language === 'ta' ? 'அவசர ஆபத்து' : 'Urgent Hazard', value: 'High', desc: language === 'ta' ? 'முதியோர்/குழந்தை ஆபத்து' : 'Danger to seniors/kids' },
                      ].map((u) => (
                        <button
                          key={u.value}
                          type="button"
                          onClick={() => setUrgency(u.value)}
                          className={`p-2.5 rounded-xl border text-center transition ${
                            urgency === u.value
                              ? u.value === 'High'
                                ? 'bg-red-50 border-red-500 ring-2 ring-red-300 font-bold text-red-900'
                                : 'bg-sky-50 border-sky-500 ring-2 ring-sky-300 font-bold text-sky-900'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          <span className="block text-xs sm:text-sm">{u.label}</span>
                          <span className="text-[10px] text-slate-400 block">{u.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Summary Review Card */}
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1">
                    <p className="font-bold text-slate-800">
                      {language === 'ta' ? 'புகார் சுருக்கம்:' : 'Review Summary:'}
                    </p>
                    <p className="text-slate-600">
                      <strong>Category:</strong> {categoryIcon} {t.categories[category] || category}
                    </p>
                    <p className="text-slate-600">
                      <strong>Title:</strong> {title || description.slice(0, 60) || 'Community issue'}
                    </p>
                    <p className="text-slate-600">
                      <strong>Details:</strong> {description || '—'}
                    </p>
                    <p className="text-slate-600">
                      <strong>Location:</strong> {address || 'Community Area'}
                    </p>
                  </div>

                  {/* Submit Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => {
                        stopActiveVoice();
                        setStep(2);
                      }}
                      className="px-4 py-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>{t.back}</span>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleSubmit}
                      className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-sm font-extrabold shadow-lg shadow-emerald-200 flex items-center gap-2 transition"
                    >
                      <Sparkles className="w-4 h-4 text-yellow-300" />
                      <span>{submitting ? t.submittingBtn : t.submitReportBtn}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
