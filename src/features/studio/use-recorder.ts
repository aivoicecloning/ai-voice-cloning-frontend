import { useEffect, useRef, useState } from "react";
import type { StartCapture } from "./capture";

type Status = "idle" | "requesting" | "recording" | "denied";

export function useRecorder(capture: StartCapture, onReady: (recording: File, seconds: number) => void) {
  const [status, setStatus] = useState<Status>("idle");
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const current = useRef<ReturnType<StartCapture> | null>(null);

  useEffect(() => () => {
    current.current?.dispose();
    current.current = null;
  }, []);

  function cancel() {
    current.current?.dispose();
    current.current = null;
    setStatus("idle");
  }

  function start(gain: number) {
    if (current.current) return;
    setStatus("requesting");
    setSeconds(0);
    setLevel(0);
    current.current = capture({
      started: () => setStatus("recording"),
      progress: (time, volume) => {
        setSeconds(time);
        setLevel(volume);
      },
      denied: () => {
        current.current = null;
        setStatus("denied");
      },
      ready: (file, time) => {
        current.current = null;
        setStatus("idle");
        onReady(file, time);
      },
    }, gain);
  }

  return {
    status, seconds, level, start, cancel,
    stop: () => current.current?.finish(),
    setGain: (gain: number) => current.current?.setGain(gain),
  };
}
