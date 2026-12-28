type Message = { kind: "ready" | "partial" | "final"; text?: string };

/** A real-time connection for one recitation. `onWords` gets everything heard so far. */
export function openLive(language: string, onWords: (heard: string) => void) {
  const socket = new WebSocket(
    `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/api/live?language=${language}`,
  );
  const finals: string[] = [];
  let ready = false;
  socket.binaryType = "arraybuffer";
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data) as Message;
    if (message.kind === "ready") {
      ready = true;
      return;
    }
    if (message.kind === "final") finals.push(message.text ?? "");
    onWords([...finals, message.kind === "partial" ? message.text : ""].join(" ").trim());
  };
  socket.onclose = () => {
    ready = false;
  };
  const early: ArrayBuffer[] = []; // sung before the connection opened
  socket.onopen = () => {
    for (const frame of early.splice(0)) socket.send(frame);
  };
  return {
    send(frame: ArrayBuffer) {
      if (socket.readyState === WebSocket.OPEN) socket.send(frame);
      else if (socket.readyState === WebSocket.CONNECTING) early.push(frame);
    },
    isReady: () => ready,
    close: () => socket.close(),
  };
}
