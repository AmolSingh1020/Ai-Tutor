import { handleTutorRequest } from "../../lib/tutor-handler.js";

export default async function handler(request) {
  return handleTutorRequest(request);
}
