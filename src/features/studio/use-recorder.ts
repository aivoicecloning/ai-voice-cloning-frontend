import { useCallback, useEffect, useRef, useState } from "react";

export const MAX_SECONDS = 30;

type Status = "idle" | "recording" | "denied";

/** Records the microphone and stops by itself after MAX_SECONDS. `level` is the loudness from 0 to 1. */
export function useRecorder(onReady: (recording: File, seconds: number) => void) {
  const [status, setStatus] = useState<Status>("idle");
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);

  const stop = useCallback(() => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  // Leaving the page or closing the dialog must release the microphone.
  useEffect(() => stop, [stop]);

  async function start() {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false } });
    } catch {
      setStatus("denied");
      return;
    }

    const context = new AudioContext();
    const analyser = context.createAnalyser();
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);

    const startedAt = performance.now();
    const elapsed = () => (performance.now() - startedAt) / 1000;
    const timer = setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      setLevel(Math.min(1, Math.max(...samples.map(Math.abs)) * 1.5));
      setSeconds(elapsed());
      if (elapsed() >= MAX_SECONDS) stop();
    }, 100);

    const chunks: Blob[] = [];
    const media = new MediaRecorder(stream);
    media.ondataavailable = ({ data }) => chunks.push(data);
    media.onstop = () => {
      clearInterval(timer);
      stream.getTracks().forEach((track) => track.stop());
      void context.close();
      setStatus("idle");
      onReady(new File(chunks, "recording", { type: media.mimeType }), elapsed());
    };
    media.start();
    recorder.current = media;
    setSeconds(0);
    setStatus("recording");
  }

  return { status, seconds, level, start, stop };
}
