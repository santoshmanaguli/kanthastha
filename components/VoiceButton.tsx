import { useState } from "react";
import { toWav } from "@/lib/audio";
import type { LanguageCode } from "@/lib/languages";
import { meterPercent } from "@/lib/level";
import { post } from "./post";
import { useRecorder } from "./useRecorder";

type Props = {
  label: string;
  language?: LanguageCode; // left out: Saaras works it out
  disabled: boolean;
  onText: (text: string) => void;
  onError: (message: string) => void;
};

/** Press, speak, and it stops by itself after a pause. */
export function VoiceButton({ label, language, disabled, onText, onError }: Props) {
  const [writing, setWriting] = useState(false);
  const recorder = useRecorder(
    {
      onFrame: () => {},
      onPiece: () => {},
      onDone: async (samples) => {
        if (!samples.length) return onError("The microphone gave no sound. Test it in the microphone box.");
        setWriting(true);
        try {
          const form = new FormData();
          if (language) form.append("language", language);
          form.append("audio", toWav(samples), "speech.wav");
          const { text } = await post<{ text: string }>("/api/hear", form);
          if (text) onText(text);
          else onError("No words were heard. Try again, a little louder.");
        } catch (e) {
          onError((e as Error).message);
        } finally {
          setWriting(false);
        }
      },
    },
    { longest: 12, stopAfterPause: true },
  );
  if (recorder.recording) {
    return (
      <button type="button" className="main live voice" onClick={recorder.stop}>
        Listening
        <span className="pulse" aria-hidden="true" style={{ width: `${meterPercent(recorder.level)}%` }} />
      </button>
    );
  }
  return (
    <button
      type="button"
      disabled={disabled || writing}
      onClick={() => {
        onError("");
        void recorder.start().then((ok) => {
          if (!ok) onError("The microphone could not be used. Allow it for this site in your browser settings.");
        });
      }}
    >
      {writing ? "Writing" : label}
    </button>
  );
}
