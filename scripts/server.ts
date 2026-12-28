// The app on your own computer, with real-time words. Vercel's WebSocket helper only works on Vercel.
//   npm run dev
import { createServer } from "node:http";
import next from "next";
import { WebSocketServer } from "ws";
import { relay, sameOrigin } from "../lib/relay";

const port = Number(process.env.PORT ?? 3000);
// Next.js closes WebSockets it does not know on the server it is attached to, so it gets a
// server that never listens, and the real one below decides where each connection goes.
const app = next({ dev: !process.argv.includes("--built"), port, httpServer: createServer() });

async function main() {
  await app.prepare();
  const handle = app.getRequestHandler();
  const upgradeNext = app.getUpgradeHandler();
  const sockets = new WebSocketServer({ noServer: true });
  createServer((req, res) => void handle(req, res))
    .on("upgrade", (req, socket, head) => {
      if (req.url !== "/api/live") return void upgradeNext(req, socket, head);
      if (!sameOrigin(req.headers.origin, req.headers.host)) return socket.destroy();
      sockets.handleUpgrade(req, socket, head, relay);
    })
    .listen(port, () => console.log(`Open http://localhost:${port}`));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
