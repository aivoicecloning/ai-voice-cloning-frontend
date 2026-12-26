export const MAX_SECONDS = 30;

type Events = {
  started(): void;
  progress(seconds: number, level: number): void;
  ready(file: File, seconds: number): void;
  denied(): void;
};

export type StartCapture = (events: Events) => { finish(): void; dispose(): void };

type Devices = {
  open(): Promise<MediaStream>;
  context(): AudioContext;
  recorder(stream: MediaStream): MediaRecorder;
  now(): number;
};

export function makeCapture(devices: Devices): StartCapture {
  return (events) => {
    let closed = false;
    let media: MediaRecorder | undefined;
    let stream: MediaStream | undefined;
    let context: AudioContext | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;

    function dispose() {
      if (closed) return;
      closed = true;
      clearInterval(timer);
      if (media) {
        media.onstop = media.ondataavailable = media.onerror = null;
        if (media.state === "recording") {
          try { media.stop(); } catch { /* Still release the stream below. */ }
        }
      }
      stream?.getTracks().forEach(track => track.stop());
      void context?.close().catch(() => {});
    }

    function fail() {
      if (closed) return;
      dispose();
      events.denied();
    }

    function finish() {
      if (media?.state === "recording") {
        try { media.stop(); } catch { fail(); }
      }
    }

    async function open() {
      const input = await devices.open();
      if (closed) {
        input.getTracks().forEach(track => track.stop());
        return;
      }
      stream = input;
      context = devices.context();
      const analyser = context.createAnalyser();
      context.createMediaStreamSource(input).connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      const chunks: Blob[] = [];
      const recorder = devices.recorder(input);
      media = recorder;
      const start = devices.now();
      const elapsed = () => (devices.now() - start) / 1000;
      recorder.onerror = fail;
      recorder.ondataavailable = ({ data }) => chunks.push(data);
      recorder.onstop = () => {
        if (closed) return;
        dispose();
        events.ready(new File(chunks, "recording", { type: recorder.mimeType }), elapsed());
      };
      recorder.start();
      events.started();
      timer = setInterval(() => {
        analyser.getFloatTimeDomainData(samples);
        const seconds = elapsed();
        events.progress(seconds, Math.min(1, Math.max(...samples.map(Math.abs)) * 1.5));
        if (seconds >= MAX_SECONDS) finish();
      }, 100);
    }

    void open().catch(fail);
    return { finish, dispose };
  };
}

export const browserCapture = makeCapture({
  open: () => navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false } }),
  context: () => new AudioContext(),
  recorder: (stream) => new MediaRecorder(stream),
  now: () => performance.now(),
});
