// Web Speech API helper for Bilingual Accessibility (Tamil 'ta-IN' & English 'en-US')

let currentUtterance = null;

export const isSpeechSynthesisSupported = () => {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
};

export const isSpeechRecognitionSupported = () => {
  return typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);
};

export const containsTamil = (text) => {
  return /[\u0B80-\u0BFF]/.test(text || '');
};

const pickVoiceForLang = (targetLang) => {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const prefix = targetLang.toLowerCase().split('-')[0];
  return (
    voices.find(v => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
    voices.find(v => v.lang.toLowerCase().startsWith(prefix)) ||
    null
  );
};

export const speakText = (text, preferredLang = 'auto', onEnd = null) => {
  if (!isSpeechSynthesisSupported()) {
    console.warn('Speech synthesis not supported in this browser.');
    if (onEnd) onEnd();
    return false;
  }

  window.speechSynthesis.cancel();
  if (!text) {
    if (onEnd) onEnd();
    return false;
  }

  const isTamil = preferredLang === 'ta' || preferredLang === 'ta-IN' || (preferredLang === 'auto' && containsTamil(text));
  const targetLang = isTamil ? 'ta-IN' : 'en-US';

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = targetLang;
  utterance.rate = 0.92; // slightly slower for elders & children
  utterance.pitch = 1.02;

  const matchingVoice = pickVoiceForLang(targetLang);
  if (matchingVoice) {
    utterance.voice = matchingVoice;
  }

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  currentUtterance = utterance;
  window.speechSynthesis.speak(utterance);
  return true;
};

export const stopSpeaking = () => {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
};

/**
 * Create a bilingual Speech Recognition instance (Tamil ta-IN or English en-US)
 * Displays live interim words while the user speaks!
 */
export const createSpeechRecognizer = ({
  lang = 'en',
  continuous = true,
  onInterim,
  onResult,
  onError,
  onEnd
}) => {
  if (!isSpeechRecognitionSupported()) {
    return null;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.continuous = continuous;
  recognition.interimResults = true;
  recognition.lang = lang === 'ta' || lang === 'ta-IN' ? 'ta-IN' : 'en-US';

  let accumulatedFinal = '';

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const segment = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        accumulatedFinal = accumulatedFinal ? `${accumulatedFinal} ${segment.trim()}` : segment.trim();
        if (onResult) onResult(segment.trim(), accumulatedFinal);
      } else {
        interim += segment;
      }
    }

    const combinedLive = [accumulatedFinal, interim.trim()].filter(Boolean).join(' ');
    if (onInterim) {
      onInterim(combinedLive);
    }
  };

  recognition.onerror = (err) => {
    console.warn('Speech recognition error:', err);
    if (onError) onError(err);
  };

  recognition.onend = () => {
    if (onEnd) onEnd(accumulatedFinal);
  };

  return recognition;
};
