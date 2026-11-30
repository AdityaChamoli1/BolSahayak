import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Check,
  Copy,
  FileText,
  Mic,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  TriangleAlert,
  Volume2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  createComplaint,
  getCategoryLabel,
  type ComplaintDraft,
  type Language,
} from "@/lib/complaint";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike extends ArrayLike<SpeechRecognitionAlternativeLike> {
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
  resultIndex: number;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructorLike = new () => SpeechRecognitionLike;
type WindowWithSpeechRecognition = Window & {
  SpeechRecognition?: SpeechRecognitionConstructorLike;
  webkitSpeechRecognition?: SpeechRecognitionConstructorLike;
};

interface InterfaceCopy {
  privacy: string;
  privacyDetail: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  inputTitle: string;
  inputHint: string;
  listening: string;
  ready: string;
  transcriptLabel: string;
  transcriptPlaceholder: string;
  clear: string;
  generate: string;
  previewTitle: string;
  emptyTitle: string;
  emptyText: string;
  issue: string;
  location: string;
  listen: string;
  stop: string;
  copy: string;
  copied: string;
  startAgain: string;
  speechUnavailable: string;
  copyUnavailable: string;
  speechError: string;
  readUnavailable: string;
  readError: string;
  wordCount: string;
  privacyNote: string;
  footer: string;
}

const copyByLanguage: Record<Language, InterfaceCopy> = {
  hi: {
    privacy: "आपकी बात, आपकी पसंद",
    privacyDetail: "ड्राफ़्ट जमा नहीं होता",
    eyebrow: "नागरिक सेवाओं के लिए बोलकर मदद",
    title: "आपकी आवाज़, आपकी समस्या।",
    subtitle: "अपनी बात बोलें या लिखें — एक साफ़, विनम्र शिकायत का मसौदा तैयार करें।",
    inputTitle: "अपनी समस्या बताइए",
    inputHint: "हिंदी या Hinglish में बोलें",
    listening: "सुन रहे हैं… अपनी समस्या बताइए",
    ready: "माइक दबाकर बोलें, या नीचे लिखें।",
    transcriptLabel: "आपकी बात",
    transcriptPlaceholder: "जैसे: Rishikesh में हमारी गली की street light तीन दिन से बंद है…",
    clear: "मिटाएँ",
    generate: "शिकायत तैयार करें",
    previewTitle: "आपका शिकायत-पत्र",
    emptyTitle: "आपका मसौदा यहाँ दिखेगा",
    emptyText: "अपनी बात लिखें या बोलें, फिर शिकायत तैयार करें।",
    issue: "समस्या का प्रकार",
    location: "बताई गई जगह",
    listen: "सुनें",
    stop: "रोकें",
    copy: "कॉपी करें",
    copied: "कॉपी हो गया",
    startAgain: "नई शिकायत",
    speechUnavailable: "इस ब्राउज़र में आवाज़ से लिखना उपलब्ध नहीं है। आप अपनी बात नीचे लिख सकते हैं।",
    copyUnavailable: "कॉपी नहीं हो पाया। शिकायत के पाठ को चुनकर कॉपी करें।",
    speechError: "आवाज़ पहचानने में दिक्कत हुई। कृपया फिर कोशिश करें या लिखें।",
    readUnavailable: "इस ब्राउज़र में आवाज़ सुनाना उपलब्ध नहीं है।",
    readError: "शिकायत पढ़कर सुनाने में दिक्कत हुई। कृपया फिर कोशिश करें।",
    wordCount: "शब्द",
    privacyNote: "आवाज़ की पहचान आपके ब्राउज़र पर निर्भर करती है। BolSahayak आपकी शिकायत जमा या यहाँ सहेजता नहीं है।",
    footer: "यह केवल तैयार किया गया मसौदा है — BolSahayak किसी सरकारी विभाग में शिकायत जमा नहीं करता।",
  },
  en: {
    privacy: "Your words, your choice",
    privacyDetail: "Drafts are not submitted",
    eyebrow: "Voice help for civic services",
    title: "Your voice. Your concern.",
    subtitle: "Speak or type what happened — and prepare a clear, respectful complaint draft.",
    inputTitle: "Tell us what happened",
    inputHint: "Speak in English or Hindi",
    listening: "Listening… tell us what happened",
    ready: "Tap the microphone to speak, or type below.",
    transcriptLabel: "Your words",
    transcriptPlaceholder: "For example: The streetlight in our lane in Rishikesh has been out for three days…",
    clear: "Clear",
    generate: "Prepare complaint",
    previewTitle: "Your complaint draft",
    emptyTitle: "Your draft will appear here",
    emptyText: "Speak or type your concern, then prepare the complaint.",
    issue: "Issue type",
    location: "Reported location",
    listen: "Listen",
    stop: "Stop",
    copy: "Copy",
    copied: "Copied",
    startAgain: "Start again",
    speechUnavailable: "Voice input is not available in this browser. You can type your concern below.",
    copyUnavailable: "Could not copy. Select the complaint text and copy it instead.",
    speechError: "We couldn't recognize that speech. Please try again or type your concern.",
    readUnavailable: "Read-aloud is not available in this browser.",
    readError: "We couldn't play the complaint aloud. Please check your browser's speech settings and try again.",
    wordCount: "words",
    privacyNote: "Voice recognition depends on your browser. BolSahayak does not submit or save your complaint here.",
    footer: "This is a prepared draft only — BolSahayak does not submit complaints to government departments.",
  },
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BolSahayak — Voice-First Civic Complaint Assistant" },
      {
        name: "description",
        content:
          "Speak or type a civic concern in Hindi or English and prepare a clear complaint draft with BolSahayak.",
      },
      { property: "og:title", content: "BolSahayak — Voice-First Civic Complaint Assistant" },
      {
        property: "og:description",
        content: "Prepare a clear civic complaint in Hindi or English by speaking or typing.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [language, setLanguage] = useState<Language>("hi");
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [reading, setReading] = useState(false);
  const [complaint, setComplaint] = useState<ComplaintDraft | null>(null);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const copy = copyByLanguage[language];

  const changeLanguage = (nextLanguage: Language) => {
    recognitionRef.current?.stop();
    setListening(false);
    setInterimTranscript("");
    setLanguage(nextLanguage);
    setMessage("");
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(
    () => () => {
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    },
    [],
  );

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    const speechWindow = window as WindowWithSpeechRecognition;
    const SpeechRecognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMessage(copy.speechUnavailable);
      return;
    }

    setMessage("");
    setInterimTranscript("");
    const recognition = new SpeechRecognition();
    recognition.lang = language === "hi" ? "hi-IN" : "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => {
      setListening(false);
      setInterimTranscript("");
    };
    recognition.onerror = (event) => {
      setListening(false);
      setInterimTranscript("");
      if (event.error !== "no-speech" && event.error !== "aborted") setMessage(copy.speechError);
    };
    recognition.onresult = (event) => {
      let completed = "";
      let inProgress = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const spoken = result?.[0]?.transcript ?? "";
        if (result?.isFinal) completed += spoken;
        else inProgress += spoken;
      }
      if (completed.trim()) {
        setTranscript((current) => [current.trim(), completed.trim()].filter(Boolean).join(" "));
      }
      setInterimTranscript(inProgress.trim());
    };
    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      setListening(false);
      setMessage(copy.speechError);
    }
  };

  const prepareComplaint = () => {
    if (!transcript.trim()) return;
    setComplaint(createComplaint(transcript, language));
    setCopied(false);
    setMessage("");
  };

  const toggleReadAloud = () => {
    if (reading) {
      window.speechSynthesis?.cancel();
      setReading(false);
      return;
    }
    if (!complaint || !window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
      setMessage(copy.readUnavailable);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(complaint.text);
    utterance.lang = complaint.language === "hi" ? "hi-IN" : "en-IN";
    utterance.onend = () => setReading(false);
    utterance.onerror = () => {
      setReading(false);
      setMessage(copy.readError);
    };
    setMessage("");
    setReading(true);
    window.speechSynthesis.speak(utterance);
  };

  const copyComplaint = async () => {
    if (!complaint) return;
    try {
      await navigator.clipboard.writeText(complaint.text);
      setCopied(true);
      setMessage("");
    } catch {
      setMessage(copy.copyUnavailable);
    }
  };

  const startAgain = () => {
    recognitionRef.current?.stop();
    window.speechSynthesis?.cancel();
    setListening(false);
    setReading(false);
    setTranscript("");
    setInterimTranscript("");
    setComplaint(null);
    setCopied(false);
    setMessage("");
  };

  const wordCount = transcript.trim() ? transcript.trim().split(/\s+/u).length : 0;

  return (
    <main className="civic-page">
      <div className="civic-shell">
        <header className="civic-header">
          <Link className="civic-brand" to="/" aria-label="BolSahayak home">
            <span className="civic-brand-mark" aria-hidden="true">
              <Mic />
            </span>
            <span className="civic-brand-name">BolSahayak</span>
          </Link>
          <div className="privacy-chip">
            <ShieldCheck aria-hidden="true" />
            <span>
              <strong>{copy.privacy}</strong>
              <small>{copy.privacyDetail}</small>
            </span>
          </div>
        </header>

        <section className="civic-intro">
          <p className="civic-eyebrow"><span />{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p className="civic-subtitle">{copy.subtitle}</p>
        </section>

        <section className="civic-workbench" aria-label={language === "hi" ? "शिकायत तैयार करें" : "Prepare a complaint"}>
          <section className="civic-panel capture-panel" aria-labelledby="capture-title">
            <div className="panel-heading">
              <div>
                <p className="step-label">01 <span>/ {language === "hi" ? "आपकी बात" : "YOUR VOICE"}</span></p>
                <h2 id="capture-title">{copy.inputTitle}</h2>
              </div>
              <div className="language-switch" role="group" aria-label={language === "hi" ? "भाषा" : "Language"}>
                <Button
                  type="button"
                  size="sm"
                  variant={language === "hi" ? "secondary" : "ghost"}
                  aria-pressed={language === "hi"}
                  onClick={() => changeLanguage("hi")}
                >
                  हिंदी
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={language === "en" ? "secondary" : "ghost"}
                  aria-pressed={language === "en"}
                  onClick={() => changeLanguage("en")}
                >
                  English
                </Button>
              </div>
            </div>

            <div className={`voice-zone${listening ? " is-listening" : ""}`}>
              <Button
                type="button"
                className={`voice-button${listening ? " is-listening" : ""}`}
                onClick={toggleListening}
                aria-label={listening ? (language === "hi" ? "सुनना रोकें" : "Stop listening") : (language === "hi" ? "बोलना शुरू करें" : "Start speaking")}
                title={listening ? copy.stop : copy.inputHint}
              >
                {listening ? <Square aria-hidden="true" /> : <Mic aria-hidden="true" />}
              </Button>
              <p className="voice-status" aria-live="polite">
                {listening ? copy.listening : copy.ready}
              </p>
              {interimTranscript ? <p className="interim-transcript">“{interimTranscript}”</p> : null}
            </div>

            <div className="transcript-heading">
              <label htmlFor="complaint-input">{copy.transcriptLabel}</label>
              <span>{copy.inputHint}</span>
            </div>
            <Textarea
              id="complaint-input"
              className="complaint-input"
              value={transcript}
              onChange={(event) => {
                setTranscript(event.target.value);
                setCopied(false);
              }}
              placeholder={copy.transcriptPlaceholder}
              rows={5}
              aria-describedby="transcript-count"
            />
            <div className="input-meta">
              <span id="transcript-count">{wordCount} {copy.wordCount}</span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setTranscript("");
                  setComplaint(null);
                  setCopied(false);
                  setMessage("");
                }}
                disabled={!transcript}
              >
                {copy.clear}
              </Button>
            </div>

            <Button
              type="button"
              className="generate-button"
              onClick={prepareComplaint}
              disabled={!transcript.trim()}
            >
              <Sparkles aria-hidden="true" />
              {copy.generate}
            </Button>
            {message ? (
              <p className="assist-message" role="status">
                <TriangleAlert aria-hidden="true" /> {message}
              </p>
            ) : null}
          </section>

          <section className="civic-panel preview-panel" aria-labelledby="preview-title">
            <div className="panel-heading preview-heading">
              <div>
                <p className="step-label">02 <span>/ {language === "hi" ? "आपका मसौदा" : "YOUR DRAFT"}</span></p>
                <h2 id="preview-title">{copy.previewTitle}</h2>
              </div>
              {complaint ? <span className="draft-ready"><Check aria-hidden="true" />{language === "hi" ? "तैयार" : "Ready"}</span> : null}
            </div>

            {complaint ? (
              <>
                <div className="complaint-meta">
                  <div>
                    <span>{copy.issue}</span>
                    <strong>{getCategoryLabel(complaint.category, complaint.language)}</strong>
                  </div>
                  {complaint.location ? (
                    <div>
                      <span>{copy.location}</span>
                      <strong>{complaint.location}</strong>
                    </div>
                  ) : null}
                </div>
                <article className="complaint-paper" aria-live="polite">
                  <pre>{complaint.text}</pre>
                </article>
                <div className="draft-actions">
                  <Button type="button" variant="outline" onClick={toggleReadAloud}>
                    {reading ? <Square aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
                    {reading ? copy.stop : copy.listen}
                  </Button>
                  <Button type="button" variant="secondary" onClick={copyComplaint}>
                    {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    {copied ? copy.copied : copy.copy}
                  </Button>
                  <Button type="button" variant="ghost" onClick={startAgain} aria-label={copy.startAgain} title={copy.startAgain}>
                    <RotateCcw aria-hidden="true" />
                  </Button>
                </div>
              </>
            ) : (
              <div className="empty-draft">
                <span className="empty-draft-icon" aria-hidden="true"><FileText /></span>
                <h3>{copy.emptyTitle}</h3>
                <p>{copy.emptyText}</p>
              </div>
            )}
          </section>
        </section>

        <div className="privacy-note">
          <ShieldCheck aria-hidden="true" />
          <p>{copy.privacyNote}</p>
        </div>
        <footer className="civic-footer">{copy.footer}</footer>
      </div>
    </main>
  );
}
