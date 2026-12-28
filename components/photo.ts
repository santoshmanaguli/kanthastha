import { post } from "./post";

const LONGEST_SIDE = 2200; // enough for small print, and well under the server's upload limit
const EVERY_MS = 2000;
const GIVE_UP_MS = 120_000;

/** Smaller and upright. Drawing it again also removes the location a phone stores in a photo. */
async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null);
  if (!image) throw new Error("That file could not be opened as a photo. Use a JPG or PNG.");
  const scale = Math.min(1, LONGEST_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return new Promise((done, fail) =>
    canvas.toBlob((b) => (b ? done(b) : fail(new Error("That photo could not be prepared."))), "image/jpeg", 0.85),
  );
}

/** Reads the words on a photo of a page. */
export async function readPhoto(file: File): Promise<string> {
  const form = new FormData();
  form.append("photo", await shrink(file), "page.jpg");
  const { job } = await post<{ job: string }>("/api/photo", form);
  for (const started = Date.now(); Date.now() - started < GIVE_UP_MS;) {
    await new Promise((r) => setTimeout(r, EVERY_MS));
    const { text } = await post<{ text: string | null }>(`/api/photo?job=${encodeURIComponent(job)}`);
    if (text === null) continue;
    if (!/[\u0900-\u0D7F]/.test(text))
      throw new Error("No Indian script was found on that photo. Try a closer, sharper one.");
    return text;
  }
  throw new Error("Reading the photo is taking too long. Try again, or paste the words.");
}
