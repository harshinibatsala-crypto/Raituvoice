import { useEffect, useRef, useState } from 'react';
import { copy, languages, type Language } from './crop-advice';
type RecognitionResult = { isFinal: boolean; 0: { transcript: string } };
type Recognition = { lang: string; continuous: boolean; interimResults: boolean; onresult: ((event: { results: ArrayLike<RecognitionResult>; resultIndex: number }) => void) | null; onerror: ((event: { error: string }) => void) | null; onend: (() => void) | null; start: () => void; stop: () => void; abort: () => void };
type SpeechWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
export function useCropSpeech(language: Language, onQuestion: (question: string, final: boolean) => void) {
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState('');
  const recognition = useRef<Recognition | null>(null);
  const onQuestionRef = useRef(onQuestion);
  useEffect(() => { onQuestionRef.current = onQuestion; }, [onQuestion]);
  useEffect(() => {
    setError(''); setListening(false); setSpeaking(false);
    return () => { recognition.current?.abort(); recognition.current = null; window.speechSynthesis?.cancel(); };
  }, [language]);
  const stopSpeech = () => { window.speechSynthesis?.cancel(); setSpeaking(false); };
  const toggleListening = () => {
    if (listening) { recognition.current?.stop(); return; }
    setError(''); stopSpeech();
    const w = window as SpeechWindow;
    const Constructor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Constructor) { setError(copy[language].unsupported); return; }
    const instance = new Constructor();
    instance.lang = languages.find(l => l.id === language)?.locale ?? 'te-IN';
    instance.continuous = false; instance.interimResults = true;
    instance.onresult = e => {
      let transcript = ''; let final = false;
      for (let i = 0; i < e.results.length; i++) { const result = e.results[i]; if (result) { transcript += result[0].transcript; final = result.isFinal; } }
      onQuestionRef.current(transcript, final);
    };
    instance.onerror = e => { setListening(false); if (e.error !== 'aborted') setError(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? copy[language].denied : copy[language].noSpeech); };
    instance.onend = () => { setListening(false); recognition.current = null; };
    recognition.current = instance;
    try { instance.start(); setListening(true); } catch { setError(copy[language].unsupported); setListening(false); }
  };
  const speak = (text: string) => {
    setError(''); recognition.current?.abort(); setListening(false);
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { setError(copy[language].speechUnsupported); return; }
    stopSpeech();
    const voice = window.speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(language));
    if (!voice) { setError(copy[language].voiceMissing); return; }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = languages.find(l => l.id === language)?.locale ?? 'te-IN'; utterance.voice = voice; utterance.rate = 0.85;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = e => { setSpeaking(false); if (e.error !== 'canceled' && e.error !== 'interrupted') setError(copy[language].speechError); };
    setSpeaking(true); window.speechSynthesis.speak(utterance);
  };
  return { listening, speaking, error, setError, toggleListening, speak, stopSpeech };
}
