"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Mic, RotateCcw, Volume2, Square, CheckCircle2, AlertCircle, MicOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LOCATIONS } from "@/data/constants";
import { useApp } from "@/providers/app-provider";
import type { CropCategory, Unit } from "@/types";
import type { CropFormValues } from "@/components/crop-form";

type SpeechRecognitionAlternativeLike = { transcript: string };
type SpeechRecognitionResultLike = { 0: SpeechRecognitionAlternativeLike; isFinal: boolean; length: number };
type SpeechRecognitionEventLike = { results: ArrayLike<SpeechRecognitionResultLike>; resultIndex: number };
type SpeechRecognitionErrorEventLike = { error: string };
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

type Status = "idle" | "listening" | "done" | "error" | "unsupported";

const BN_DIGITS: Record<string, string> = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };
function normalizeDigits(input: string): string { return input.replace(/[০-৯]/g, (d) => BN_DIGITS[d] ?? d); }
function parseNumberNear(text: string, patterns: RegExp[]): number | null {
  for (const p of patterns) {
    const m = text.match(p);
    if (m) {
      const n = Number(normalizeDigits(m[1]).replace(/,/g, ""));
      if (Number.isFinite(n) && n > 0) return n;
    }
  }
  return null;
}

const CROP_MAP: { name: string; category: CropCategory; keywords: string[] }[] = [
  { name: "টমেটো (Tomato)", category: "vegetables", keywords: ["টমেটো", "tomato"] },
  { name: "আলু (Potato)", category: "vegetables", keywords: ["আলু", "potato"] },
  { name: "পেঁয়াজ (Onion)", category: "vegetables", keywords: ["পেঁয়াজ", "পিয়াজ", "onion"] },
  { name: "বেগুন (Brinjal)", category: "vegetables", keywords: ["বেগুন", "brinjal", "eggplant"] },
  { name: "কাঁচা মরিচ (Green Chili)", category: "spices", keywords: ["মরিচ", "chili", "chilli"] },
  { name: "ধান/চাল (Rice)", category: "rice", keywords: ["ধান", "চাল", "rice", "paddy"] },
  { name: "গম (Wheat)", category: "rice", keywords: ["গম", "wheat"] },
  { name: "আম (Mango)", category: "fruits", keywords: ["আম", "mango"] },
  { name: "মসুর ডাল (Lentil)", category: "pulses", keywords: ["ডাল", "dal", "lentil", "মসুর"] },
  { name: "পাট (Jute)", category: "other", keywords: ["পাট", "jute"] },
];

function detectCrop(text: string): { name: string; category: CropCategory } | null {
  const lower = text.toLowerCase();
  for (const c of CROP_MAP) {
    if (c.keywords.some((k) => lower.includes(k.toLowerCase()))) return { name: c.name, category: c.category };
  }
  return null;
}
function detectUnit(text: string): Unit | null {
  const lower = text.toLowerCase();
  if (/(কেজি|কিলো|kg|kilo)/.test(lower)) return "kg";
  if (/(মণ|মন|quintal)/.test(lower)) return "quintal";
  if (/(টন|tonne|ton)/.test(lower)) return "tonne";
  if (/(টি|পিস|piece|pieces)/.test(lower)) return "piece";
  return null;
}
function detectLocation(text: string): string | null {
  const lower = text.toLowerCase();
  for (const loc of LOCATIONS) { if (lower.includes(loc.toLowerCase())) return loc; }
  const bnMap: Record<string, string> = { "বগুড়া": "Bogura", "বগুড়া": "Bogura", "রাজশাহী": "Rajshahi", "কুষ্টিয়া": "Kushtia", "কুষ্টিয়া": "Kushtia", "দিনাজপুর": "Dinajpur", "রংপুর": "Rangpur", "কুমিল্লা": "Comilla", "সিলেট": "Sylhet", "ফরিদপুর": "Faridpur" };
  for (const [bn, en] of Object.entries(bnMap)) { if (text.includes(bn)) return en; }
  return null;
}

export function parseVoiceListing(text: string): Partial<CropFormValues> {
  const normalized = normalizeDigits(text);
  const out: Partial<CropFormValues> = {};
  const crop = detectCrop(text);
  if (crop) { out.name = crop.name; out.category = crop.category; }

  const qty = parseNumberNear(normalized, [
    /(\d+(?:\.\d+)?)\s*(?:কেজি|কিলো|kg|kilo|মণ|মন|কুইন্টাল|quintal|টন|tonne|ton|টি|পিস|piece|pieces)/i,
    /(?:আছে|have|got)\s*(\d+(?:\.\d+)?)/i,
  ]);
  if (qty != null) out.quantity = String(qty);

  const unit = detectUnit(text);
  if (unit) out.unit = unit;

  const price = parseNumberNear(normalized, [
    /(?:প্রতি|per)\s*(?:কেজি|কিলো|kg|মণ|টন|টি|piece)?\s*(\d+(?:\.\d+)?)\s*(?:টাকা|taka|tk|bdt)/i,
    /(\d+(?:\.\d+)?)\s*(?:টাকা|taka|tk|bdt)\s*(?:প্রতি|per)/i,
    /(?:দাম|price)\s*(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:টাকা|taka|tk)\b/i,
  ]);
  if (price != null) out.askingPrice = String(price);

  const loc = detectLocation(text);
  if (loc) out.location = loc;

  const trimmed = text.trim();
  if (trimmed.length > 0) out.description = trimmed.length > 140 ? trimmed.slice(0, 140) + "…" : trimmed;
  return out;
}

export function VoiceListingAssistant({ onApply }: { onApply: (values: Partial<CropFormValues>) => void }) {
  const { t, language } = useApp();
  const [status, setStatus] = useState<Status>("idle");
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const supported = useSyncExternalStore(
    () => () => {},
    () => !!(window.SpeechRecognition || window.webkitSpeechRecognition),
    () => null as boolean | null,
  );

  const parsed = useMemo(() => (transcript ? parseVoiceListing(transcript) : null), [transcript]);

  function stopRecognition() { try { recognitionRef.current?.stop(); } catch { /* ignore */ } }

  function startRecognition() {
    setErrorMsg(null);
    setTranscript("");
    setInterim("");
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) { setStatus("unsupported"); setErrorMsg(t("voice.unsupported")); return; }
    try { recognitionRef.current?.abort(); } catch { /* ignore */ }
    const rec = new Ctor();
    recognitionRef.current = rec;
    rec.lang = "bn-BD";
    rec.interimResults = true;
    rec.continuous = true;
    rec.onresult = (event: SpeechRecognitionEventLike) => {
      let finalChunk = "";
      let interimText = "";
      // Process only new results from resultIndex to avoid re-appending old finals.
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const text = (res[0]?.transcript ?? "").trim();
        if (!text) continue;
        if (res.isFinal) finalChunk += (finalChunk ? " " : "") + text;
        else interimText += (interimText ? " " : "") + text;
      }
      if (finalChunk) {
        setTranscript((prev) => {
          const next = (prev ? `${prev} ${finalChunk}` : finalChunk).replace(/\s+/g, " ").trim();
          return next;
        });
      }
      // Show interim text separately (replace, never append to transcript).
      setInterim(interimText);
    };
    rec.onerror = (event: SpeechRecognitionErrorEventLike) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") setErrorMsg(t("voice.micDenied"));
      else if (event.error === "no-speech") setErrorMsg(t("voice.noSpeech"));
      else if (event.error === "aborted") return;
      else setErrorMsg(t("voice.error"));
      setStatus("error");
    };
    rec.onend = () => { setInterim(""); setStatus((s) => (s === "listening" ? "done" : s)); };
    try { rec.start(); setStatus("listening"); } catch { setErrorMsg(t("voice.error")); setStatus("error"); }
  }

  function handleRetry() {
    try { recognitionRef.current?.abort(); } catch { /* ignore */ }
    setTranscript("");
    setInterim("");
    setErrorMsg(null);
    setStatus("idle");
  }
  function handleApply() { if (parsed) onApply(parsed); }

  function speak(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language === "bn" ? "bn-BD" : "en-US";
    window.speechSynthesis.speak(u);
  }

  function speakFormSummary() {
    if (!parsed) return;
    const parts: string[] = [];
    if (language === "bn") {
      parts.push("আপনার পণ্যের তথ্য");
      if (parsed.name) parts.push(`পণ্য ${parsed.name}`);
      if (parsed.quantity) parts.push(`পরিমাণ ${parsed.quantity}`);
      if (parsed.askingPrice) parts.push(`দাম প্রতি একক ${parsed.askingPrice} টাকা`);
      if (parsed.location) parts.push(`স্থান ${parsed.location}`);
      parts.push("দয়া করে দেখে নিয়ে নিশ্চিত করুন");
    } else {
      parts.push("Listing details");
      if (parsed.name) parts.push(`Product ${parsed.name}`);
      if (parsed.quantity) parts.push(`Quantity ${parsed.quantity}`);
      if (parsed.askingPrice) parts.push(`Price ${parsed.askingPrice} taka per unit`);
      if (parsed.location) parts.push(`Location ${parsed.location}`);
      parts.push("Please review and confirm");
    }
    speak(parts.join(". "));
  }

  const isListening = status === "listening";

  return (
    <Card className="border-2 border-forest-200 bg-forest-50/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Mic className="h-5 w-5 text-forest-700" aria-hidden />
          {t("voice.addByVoice")}
        </CardTitle>
        <p className="text-sm text-forest-900/75">{t("voice.example")}</p>
        <p className="text-xs font-medium text-amber-800">{t("voice.notAuto")}</p>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {supported === false ? (
          <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p>{t("voice.unsupported")}</p>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            {!isListening ? (
              <Button size="lg" onClick={startRecognition} className="min-h-14 px-6 text-base">
                <Mic className="h-6 w-6" aria-hidden />
                {t("voice.addByVoice")}
              </Button>
            ) : (
              <Button size="lg" variant="danger" onClick={stopRecognition} className="min-h-14 px-6 text-base">
                <Square className="h-5 w-5" aria-hidden />
                {t("voice.stop")}
              </Button>
            )}
            <Button variant="outline" size="lg" onClick={handleRetry} className="min-h-14">
              <RotateCcw className="h-4 w-4" aria-hidden />
              {t("voice.retry")}
            </Button>
            <Button variant="ghost" size="lg" onClick={() => speak(language === "bn" ? "অনুগ্রহ করে আপনার পণ্যের নাম, পরিমাণ, এবং প্রতি কেজি দাম বলুন।" : "Please say your product name, quantity, and price per unit.")} className="min-h-14">
              <Volume2 className="h-4 w-4" aria-hidden />
              {t("voice.readAloud")}
            </Button>
          </div>
        )}

        <div className="min-h-6" aria-live="polite">
          {isListening && (
            <p className="flex items-center gap-2 text-sm font-semibold text-red-700">
              <span className="inline-block h-3 w-3 animate-pulse rounded-full bg-red-600" aria-hidden />
              <span>{t("voice.listening")}</span>
            </p>
          )}
          {status === "done" && transcript && (
            <p className="flex items-center gap-2 text-sm font-semibold text-leaf-700">
              <CheckCircle2 className="h-4 w-4" aria-hidden />
              <span>{t("voice.review")}</span>
            </p>
          )}
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            <MicOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p>{errorMsg}</p>
          </div>
        )}

        {(transcript || interim) && (
          <div className="rounded-xl border border-forest-900/10 bg-white px-4 py-3">
            <p className="text-xs font-semibold text-forest-900/60">{t("voice.processing")}</p>
            <p className="mt-1 text-sm text-forest-900">{transcript}{interim ? <span className="text-forest-900/50"> {interim}</span> : null}</p>
          </div>
        )}

        {parsed && transcript && (
          <div className="rounded-xl border border-leaf-600/20 bg-leaf-50 px-4 py-3">
            <p className="text-xs font-semibold text-leaf-900/70">{t("voice.review")}</p>
            <dl className="mt-2 grid gap-1 text-sm text-forest-900 sm:grid-cols-2">
              {parsed.name && <div><dt className="inline font-semibold">{t("crops.cropName")}: </dt><dd className="inline">{parsed.name}</dd></div>}
              {parsed.quantity && <div><dt className="inline font-semibold">{t("common.quantity")}: </dt><dd className="inline">{parsed.quantity} {parsed.unit ?? ""}</dd></div>}
              {parsed.askingPrice && <div><dt className="inline font-semibold">{t("crops.askingPrice")}: </dt><dd className="inline">{parsed.askingPrice}</dd></div>}
              {parsed.location && <div><dt className="inline font-semibold">{t("common.location")}: </dt><dd className="inline">{parsed.location}</dd></div>}
            </dl>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="lg" onClick={handleApply}>
                <CheckCircle2 className="h-4 w-4" aria-hidden />
                {language === "bn" ? "ফর্মে বসান" : "Apply to form"}
              </Button>
              <Button variant="outline" size="lg" onClick={speakFormSummary}>
                <Volume2 className="h-4 w-4" aria-hidden />
                {t("voice.readForm")}
              </Button>
            </div>
          </div>
        )}

        <p className="text-[11px] text-forest-900/55">{t("voice.browserNote")}</p>
      </CardContent>
    </Card>
  );
}
