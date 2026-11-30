import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, AudioLines, BadgeCheck, Check, ChevronRight, CircleHelp, Globe2, Heart, Leaf, Lightbulb, MessageCircle, Mic, ShieldCheck, Sparkles, Sprout, Square, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import farmLandscape from '@/assets/farm-landscape.jpg';
import { adviceText, copy, crops, diagnose, getAdvisory, languages, type Crop, type Diagnosis, type Language } from '@/lib/crop-advice';
import { useCropSpeech } from '@/lib/use-crop-speech';
export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Raitu Voice – Multilingual AI Crop Doctor' },
    { name: 'description', content: 'Speak your crop problem in Telugu, Kannada, Hindi or English. Get free, preliminary crop guidance for cotton, paddy, chilli and tomato.' },
    { property: 'og:title', content: 'Raitu Voice – A voice for every farmer' },
    { property: 'og:description', content: 'Practical, multilingual crop guidance for Indian farmers. Ask by voice or text and listen to the advice.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }), component: Index,
});
const symbols: Record<Crop, string> = { cotton: '🌿', paddy: '🌾', chilli: '🌶️', tomato: '🍅' };
function Index() {
  const [language, setLanguage] = useState<Language>('te');
  const [crop, setCrop] = useState<Crop>('cotton');
  const [question, setQuestion] = useState('');
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [formError, setFormError] = useState('');
  const adviceRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const t = copy[language];
  const speech = useCropSpeech(language, (text, final) => { setQuestion(text); if (final) submitQuestion(text); });
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  function submitQuestion(text: string, selected: Crop = crop) {
    speech.stopSpeech(); speech.setError(''); setFormError('');
    if (!text.trim()) { setFormError(t.empty); setDiagnosis(null); inputRef.current?.focus(); return; }
    const result = diagnose(text, selected);
    if (!result) { setFormError(t.unknown); setDiagnosis(null); return; }
    setCrop(result.crop); setDiagnosis(result);
    setTimeout(() => adviceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  }
  function chooseSample(sampleCrop: Crop) { const text = t.samples[sampleCrop]; setQuestion(text); setCrop(sampleCrop); submitQuestion(text, sampleCrop); }
  const a = diagnosis ? getAdvisory(diagnosis, language) : null;
  function changeLanguage(value: string) {
    const next = languages.find(l => l.id === value); if (!next) return;
    // Translate one-tap questions; preserve a farmer's own words.
    const sampleCrop = crops.find(c => question === t.samples[c]);
    if (sampleCrop) setQuestion(copy[next.id].samples[sampleCrop]);
    setLanguage(next.id); setFormError('');
  }
  return <div lang={language}>
    <header className="site-header"><div className="container-main header-inner">
      <a href="#" className="brand" aria-label="Raitu Voice"><span className="brand-icon"><Sprout size={25} /></span><span><span className="brand-name">Raitu Voice<span className="text-primary">.</span></span><span className="brand-sub">MULTILINGUAL AI CROP DOCTOR</span></span></a>
      <nav className="header-nav" aria-label="Main navigation"><a href="#ask">{t.navAsk}</a><a href="#crops">{t.navCrops}</a><a href="#how">{t.navHow}</a></nav>
      <label className="language-select"><Globe2 size={16} /><select aria-label="Language" value={language} onChange={e => changeLanguage(e.target.value)}>{languages.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
    </div></header>
    <main>
      <section className="hero"><img className="hero-image" src={farmLandscape} alt="An Indian farmer tending green fields, with cotton, paddy, chillies and tomatoes" width={1536} height={1024} /><div className="container-main hero-content">
        <div className="hero-badge"><Sprout size={15} />{t.badge}</div>
        <h1>Raitu Voice</h1><p className="hero-tagline">{t.tagline}</p><p className="hero-intro">{t.intro}</p>
        <div className="trust-row"><span><Check size={13} />{t.free}</span><span><Globe2 size={13} />{t.native}</span><span><ShieldCheck size={13} />{t.noKey}</span></div>
      </div></section>
      <section id="ask" className="container-main ask-section">
        <div className="section-heading"><h2>{t.assistant}</h2><p>{t.assistantSub}</p></div>
        <div className="workspace"><div className="question-panel">
          <div id="crops"><span className="field-title">{t.choose}</span><div className="crop-grid">{crops.map(c => <Button key={c} variant={crop === c ? 'cropSelected' : 'crop'} className="crop-button" aria-pressed={crop === c} onClick={() => { speech.stopSpeech(); setCrop(c); setDiagnosis(null); setFormError(''); }}><span aria-hidden className="crop-symbol">{symbols[c]}</span><span>{t.cropNames[c]}</span></Button>)}</div></div>
          <div className="voice-area"><Button variant="default" className={`mic-button ${speech.listening ? 'is-listening' : ''}`} onClick={speech.toggleListening} aria-label={speech.listening ? t.listening : t.tap} aria-pressed={speech.listening}>{speech.listening ? <Square /> : <Mic />}</Button><span className="voice-label" aria-live="polite">{speech.listening ? t.listening : t.tap}</span><span className="voice-hint">{t.micHint}</span></div>
          <div className="or-divider">{t.or}</div>
          <form className="question-form" onSubmit={e => { e.preventDefault(); submitQuestion(question); }}>
            <textarea ref={inputRef} className="question-input" aria-label={t.or} placeholder={t.placeholder} value={question} onChange={e => setQuestion(e.target.value)} rows={2} />
            <div className="form-bottom"><span className="locale-tag"><MessageCircle size={13} />{languages.find(l => l.id === language)?.name}</span><Button type="submit" disabled={speech.listening}>{t.submit}<ArrowRight size={15} /></Button></div>
          </form>
          {(formError || speech.error) && <div className="error-message" role="alert"><CircleHelp size={16} /><span>{formError || speech.error}</span></div>}
        </div><aside className="samples-panel"><h3 className="samples-heading"><Sparkles size={17} className="text-harvest" />{t.examples}</h3><p className="samples-sub">{t.exampleSub}</p><div className="sample-list">{crops.map(c => <Button key={c} variant="outline" className="sample-button" onClick={() => chooseSample(c)} disabled={speech.listening}><span><small>{t.cropNames[c]}</small><span className="sample-text">{t.samples[c]}</span></span><ChevronRight size={16} className="text-primary" /></Button>)}</div><div className="engine-note"><ShieldCheck size={13} /><span>{t.note}</span></div></aside></div>
      </section>
      {diagnosis && a && <section className="container-main advice-section" ref={adviceRef} aria-live="polite"><div className="advice-header"><div><span className="preliminary"><Lightbulb size={13} />{t.preliminary}</span><h2>{t.advice} · {t.cropNames[diagnosis.crop]}</h2></div><Leaf size={25} className="text-primary" /></div><div className="advice-grid">
        <article className="advice-card"><span className="advice-card-icon"><CircleHelp size={20} /></span><h3>{t.reason}</h3><p>{a.reason}</p></article>
        <article className="advice-card"><span className="advice-card-icon"><BadgeCheck size={20} /></span><h3>{t.action}</h3><ol>{a.actions.map(action => <li key={action}>{action}</li>)}</ol></article>
        <article className="advice-card"><span className="advice-card-icon"><Sprout size={20} /></span><h3>{t.treatment}</h3><p>{a.treatment}</p></article>
      </div><div className="advice-footer"><Button onClick={() => speech.speaking ? speech.stopSpeech() : speech.speak(adviceText(diagnosis, language))}>{speech.speaking ? <Square /> : <Volume2 />}{speech.speaking ? t.stop : t.listen}</Button><Button variant="ghost" onClick={() => { speech.stopSpeech(); speech.setError(''); setDiagnosis(null); setQuestion(''); setFormError(''); inputRef.current?.focus(); document.getElementById('ask')?.scrollIntoView({ behavior: 'smooth' }); }}><MessageCircle />{t.reset}</Button></div>{speech.error && <div className="error-message" role="status"><CircleHelp size={16} /><span>{speech.error}</span></div>}</section>}
      <section id="how" className="how-section"><div className="container-main"><div className="section-heading"><h2>{t.how}</h2><p>{t.howSub}</p></div><div className="steps-grid">{[Mic, AudioLines, Sprout].map((Icon, i) => <div className="step" key={i}><span className="step-icon"><Icon size={21} /></span><h3>{i + 1}. {t.steps[i]}</h3><p>{t.stepText[i]}</p></div>)}</div></div></section>
      <div className="container-main disclaimer"><ShieldCheck size={18} /><p>{t.disclaimer}</p></div>
    </main>
    <footer className="site-footer"><div className="container-main footer-inner"><span className="footer-brand"><Sprout size={20} />Raitu Voice.</span><p>{t.footer}</p><p className="footer-purpose"><Heart size={12} />{t.builtIn}</p></div></footer>
  </div>;
}
