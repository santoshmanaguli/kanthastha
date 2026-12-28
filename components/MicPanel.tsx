import { levelState, meterPercent, type LevelState } from "@/lib/level";
import type { useRecorder } from "./useRecorder";

const LEVEL_LABEL: Record<LevelState, string> = {
  silent: "No sound from this microphone. Choose another one.",
  quiet: "Too quiet. Move closer.",
  good: "Good. The microphone hears you.",
  loud: "Too loud. Move back a little.",
};

/** Always visible: which microphone is in use, and whether it hears anything. */
export function MicPanel({ recorder, busy }: { recorder: ReturnType<typeof useRecorder>; busy: boolean }) {
  const { recording, testing, mics, micId } = recorder;
  const active = recording || testing;
  const level = levelState(recorder.recent);
  const warming = recorder.seconds < 2 && level === "silent";
  const idle = mics.length ? "Press Test and speak to see if it hears you." : "Press Test to choose a microphone.";
  return (
    <div className={`mic ${active ? level : ""}`}>
      <div className="controls">
        <label>
          Microphone{" "}
          <select
            value={mics.some((m) => m.id === micId) ? micId : ""}
            disabled={recording || busy || !mics.length}
            onChange={(e) => void recorder.test(e.target.value)}
          >
            {!mics.some((m) => m.id === micId) && <option value="">Browser&apos;s choice</option>}
            {mics.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        {!recording && (
          <button disabled={busy} onClick={() => (testing ? recorder.stop() : void recorder.test(micId))}>
            {testing ? "Stop test" : "Test"}
          </button>
        )}
      </div>
      <div className="bar" aria-hidden="true">
        <span style={{ width: `${active ? meterPercent(recorder.level) : 0}%` }} />
      </div>
      <p role="status">{!active ? idle : warming ? "Listening. Say something." : LEVEL_LABEL[level]}</p>
    </div>
  );
}
