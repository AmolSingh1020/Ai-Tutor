import { handleTutorRequest } from "../lib/tutor-handler.js";

export const config = { maxDuration: 60 };

export default async function tutor(req, res) {
  const method = req.method || "POST";
  const headers = { "content-type": req.headers["content-type"] || "application/json" };
  const body = typeof req.body === "string"
    ? req.body
    : req.body === undefined
      ? undefined
      : JSON.stringify(req.body);
  const request = new Request(new URL(req.url || "/api/tutor", "https://" + (req.headers.host || "localhost")), {
    method,
    headers,
    body: method === "GET" || method === "HEAD" ? undefined : body
  });
  const response = await handleTutorRequest(request);
  res.statusCode = response.status;
  response.headers.forEach((value, key) => res.setHeader(key, value));
  res.end(await response.text());
}
