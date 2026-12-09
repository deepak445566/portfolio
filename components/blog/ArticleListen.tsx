"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, Square } from "lucide-react";

/** idle -> playing <-> paused; Stop or the end of the text returns to idle. */
type State = "idle" | "playing" | "paused";
const RATES = [0.75, 1, 1.25, 1.5];

export type ListenLabels = {
  heading: string;
  region: string;
  play: string;
  pause: string;
  resume: string;
  stop: string;
  speed: string;
  progress: string;
  unsupported: string;
};

/**
 * "Listen to this article": reads the post aloud with the browser's speech synthesis.
 * The text is spoken in short chunks (long utterances get cut off in some browsers);
 * the bar under the controls follows the spoken position.
 */
export function ArticleListen({ segments, lang, labels }: { segments: string[]; lang: string; labels: ListenLabels }) {
  const [state, setState] = useState<State>("idle");
  const [rate, setRate] = useState(1);
  const [progress, setProgress] = useState(0);
  const [supported, setSupported] = useState(true);
  const run = useRef(0);
  const index = useRef(0);

  const { offsets, total } = useMemo(() => {
    const offs: number[] = [];
    let sum = 0;
    for (const s of segments) {
      offs.push(sum);
      sum += s.length + 1;
    }
    offs.push(sum);
    return { offsets: offs, total: Math.max(1, sum) };
  }, [segments]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) setSupported(false);
    return () => {
      run.current++;
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const pickVoice = () => {
    const voices = window.speechSynthesis.getVoices();
    const base = lang.split("-")[0].toLowerCase();
    return voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ?? voices.find((v) => v.lang.toLowerCase().startsWith(base));
  };

  const speakFrom = (i: number, r: number) => {
    const synth = window.speechSynthesis;
    const token = ++run.current;
    synth.cancel();
    // Chrome keeps the engine paused across cancel(), so a new utterance would stay silent.
    if (synth.paused) synth.resume();
    if (i >= segments.length) {
      setState("idle");
      setProgress(1);
      return;
    }
    index.current = i;
    const u = new SpeechSynthesisUtterance(segments[i]);
    u.lang = lang;
    u.rate = r;
    const voice = pickVoice();
    if (voice) u.voice = voice;
    u.onboundary = (e) => {
      if (run.current === token) setProgress((offsets[i] + e.charIndex) / total);
    };
    u.onend = () => {
      if (run.current !== token) return;
      setProgress(offsets[i + 1] / total);
      speakFrom(i + 1, r);
    };
    u.onerror = () => {
      if (run.current !== token) return;
      setState("idle");
    };
    synth.speak(u);
    setState("playing");
  };

  const toggle = () => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    if (state === "idle") {
      setProgress(0);
      speakFrom(0, rate);
    } else if (state === "playing") {
      synth.pause();
      setState("paused");
    } else {
      synth.resume();
      setState("playing");
    }
  };

  const stop = () => {
    run.current++;
    window.speechSynthesis.cancel();
    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    setState("idle");
    setProgress(0);
  };

  const changeRate = (r: number) => {
    setRate(r);
    if (state !== "idle") speakFrom(index.current, r);
  };

  const mainLabel = state === "playing" ? labels.pause : state === "paused" ? labels.resume : labels.play;
  const pct = Math.round(progress * 100);

  return (
    <section className="blog-tts" aria-label={labels.region}>
      <div className="blog-tts-row">
        <p className="blog-tts-heading">{labels.heading}</p>
        <div className="blog-tts-controls">
          <button
            type="button"
            className="blog-tts-btn blog-tts-btn-primary"
            aria-label={mainLabel}
            title={supported ? undefined : labels.unsupported}
            disabled={!supported}
            onClick={toggle}
          >
            {state === "playing" ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            <span>{mainLabel}</span>
          </button>
          <button type="button" className="blog-tts-btn" disabled={state === "idle"} aria-label={labels.stop} onClick={stop}>
            <Square size={16} aria-hidden="true" />
            <span>{labels.stop}</span>
          </button>
          <label className="blog-tts-rate">
            <span>{labels.speed}</span>
            <select aria-label={labels.speed} value={String(rate)} onChange={(e) => changeRate(Number(e.target.value))}>
              {RATES.map((r) => (
                <option key={r} value={String(r)}>
                  {r}x
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div
        className="blog-tts-progress"
        role="progressbar"
        aria-label={labels.progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <div className="blog-tts-progress-bar" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </section>
  );
}
