/** Call this app's own server. Without a body it is a GET. Errors carry a message for the learner. */
export async function post<T>(url: string, body?: FormData | object): Promise<T> {
  const init: RequestInit =
    body === undefined
      ? {}
      : body instanceof FormData
        ? { method: "POST", body }
        : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
  const res = await fetch(url, init).catch(() => null);
  if (!res) throw new Error("Could not reach the app. Check your connection and try again.");
  const answer = await res.json().catch(() => null);
  if (!res.ok || !answer) throw new Error(answer?.error ?? "Something went wrong. Try again.");
  return answer as T;
}
