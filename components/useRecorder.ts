import { useEffect, useRef, useState } from "react";

const LIMIT_SECONDS = 28; // Saaras accepts at most 30 seconds per request

/** Records from the microphone. `onDone` receives the finished recording. */
export function useRecorder(onDone: (audio: Blob) => void) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  const stop = () => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  };

  async function start() {
    setError("");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError("The microphone is blocked. Allow it for this site in your browser settings, then try again.");
      return;
    }
    const type = ["audio/webm;codecs=opus", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t));
    const r = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const chunks: Blob[] = [];
    r.ondataavailable = (e) => chunks.push(e.data);
    r.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      setRecording(false);
      done.current(new Blob(chunks, { type: r.mimeType }));
    };
    recorder.current = r;
    r.start();
    setSeconds(0);
    setRecording(true);
  }

  useEffect(() => {
    if (!recording) return;
    const startedAt = Date.now();
    const timer = setInterval(() => {
      const s = Math.floor((Date.now() - startedAt) / 1000);
      setSeconds(s);
      if (s >= LIMIT_SECONDS) stop();
    }, 250);
    return () => clearInterval(timer);
  }, [recording]);

  return { recording, seconds, limit: LIMIT_SECONDS, error, start, stop };
}
