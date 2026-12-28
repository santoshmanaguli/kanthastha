import { useEffect, useRef, useState } from "react";
import { SAMPLE_RATE } from "@/lib/audio";
import { loudness, SILENCE } from "@/lib/level";
import { createFramer } from "@/lib/stream";

const LIMIT_SECONDS = 90; // six parts at most, see lib/audio.ts
const PIECE_MIN = 5; // seconds before a live piece may be cut at a pause
const PIECE_MAX = 9;

// Runs on the audio thread and hands over the microphone samples in small blocks.
const TAP = `registerProcessor("tap", class extends AudioWorkletProcessor {
  constructor() { super(); this.block = new Float32Array(2048); this.at = 0; }
  process([input]) {
    for (const s of input[0] ?? []) {
      this.block[this.at++] = s;
      if (this.at === this.block.length) { this.port.postMessage(this.block.slice()); this.at = 0; }
    }
    return true;
  }
});`;

export type Mic = { id: string; name: string };
type Handlers = {
  onFrame: (frame: ArrayBuffer) => void; // 100 ms at a time, for real-time words
  onPiece: (samples: Float32Array<ArrayBuffer>) => void; // a few seconds, while still recording
  onDone: (samples: Float32Array<ArrayBuffer>) => void; // the whole recording; empty if the microphone gave no sound
};

function join(blocks: Float32Array[]): Float32Array<ArrayBuffer> {
  const all = new Float32Array(blocks.reduce((n, b) => n + b.length, 0));
  let at = 0;
  for (const b of blocks) {
    all.set(b, at);
    at += b.length;
  }
  return all;
}

/** Convert from the microphone's own rate to the rate Saaras works best with. */
async function resample(samples: Float32Array<ArrayBuffer>, rate: number): Promise<Float32Array<ArrayBuffer>> {
  if (!samples.length) return samples;
  const context = new OfflineAudioContext(1, Math.ceil((samples.length * SAMPLE_RATE) / rate), SAMPLE_RATE);
  const buffer = context.createBuffer(1, samples.length, rate);
  buffer.copyToChannel(samples, 0);
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.start();
  return (await context.startRendering()).getChannelData(0);
}

export function useRecorder(handlers: Handlers) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0); // now
  const [recent, setRecent] = useState(0); // loudest in the last second or so, steadier than `level`
  const [error, setError] = useState("");
  const [mics, setMics] = useState<Mic[]>([]);
  const [micId, setMicId] = useState("");
  const latest = useRef(handlers);
  const finish = useRef<() => void>(() => {});
  useEffect(() => {
    latest.current = handlers;
  });
  useEffect(() => () => finish.current(), []);

  /** Returns false if the microphone could not be used. */
  async function start(): Promise<boolean> {
    setError("");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        // Noise suppression is made for speech and can remove long sung notes.
        audio: {
          deviceId: micId ? { exact: micId } : undefined,
          noiseSuppression: false,
          echoCancellation: false,
          autoGainControl: true,
        },
      });
    } catch (e) {
      const missing = e instanceof DOMException && (e.name === "NotFoundError" || e.name === "OverconstrainedError");
      setMicId("");
      setError(
        missing
          ? "That microphone was not found. Connect one, then try again."
          : "The microphone is blocked. Allow it for this site in your browser settings, then try again.",
      );
      return false;
    }

    const context = new AudioContext();
    const module = URL.createObjectURL(new Blob([TAP], { type: "text/javascript" }));
    await context.audioWorklet.addModule(module);
    URL.revokeObjectURL(module);
    const tap = new AudioWorkletNode(context, "tap", {
      numberOfOutputs: 0,
      channelCount: 1,
      channelCountMode: "explicit",
    });
    context.createMediaStreamSource(stream).connect(tap);

    const rate = context.sampleRate;
    const blocks: Float32Array[] = [];
    const frames = createFramer(rate, (frame) => latest.current.onFrame(frame));
    let total = 0;
    let pieceFrom = 0; // index of the first block in the current live piece
    let pieceLength = 0;
    let pieceLoudest = 0;
    let loudest = 0;
    let held = 0;
    let done = false;

    finish.current = () => {
      if (done) return;
      done = true;
      stream.getTracks().forEach((t) => t.stop());
      void context.close();
      setRecording(false);
      setLevel(0);
      const all = loudest < SILENCE ? new Float32Array(0) : join(blocks);
      void resample(all, rate).then((s) => latest.current.onDone(s));
    };

    tap.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
      if (done) return;
      const now = loudness(data);
      blocks.push(data);
      frames(data);
      total += data.length;
      pieceLength += data.length / rate;
      pieceLoudest = Math.max(pieceLoudest, now);
      loudest = Math.max(loudest, now);
      held = Math.max(now, held * 0.95);
      setLevel(now);
      setRecent(held);
      setSeconds(Math.floor(total / rate));

      const pause = now < pieceLoudest * 0.15;
      if (pieceLength >= PIECE_MAX || (pieceLength >= PIECE_MIN && pause)) {
        const piece = join(blocks.slice(pieceFrom));
        if (pieceLoudest >= SILENCE) void resample(piece, rate).then((s) => latest.current.onPiece(s));
        pieceFrom = blocks.length;
        pieceLength = 0;
        pieceLoudest = 0;
      }
      if (total / rate >= LIMIT_SECONDS) finish.current();
    };

    setSeconds(0);
    setRecent(0);
    setRecording(true);
    // Microphone names are only available after permission has been given.
    const devices = await navigator.mediaDevices.enumerateDevices();
    setMics(
      devices.filter((d) => d.kind === "audioinput" && d.deviceId).map((d) => ({ id: d.deviceId, name: d.label })),
    );
    setMicId(stream.getAudioTracks()[0]?.getSettings().deviceId ?? "");
    return true;
  }

  return {
    recording,
    seconds,
    limit: LIMIT_SECONDS,
    level,
    recent,
    error,
    mics,
    micId,
    chooseMic: setMicId,
    start,
    stop: () => finish.current(),
  };
}
