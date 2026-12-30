import { toNextJsHandler } from "better-auth/next-js";
import { getAuth, resetAuth } from "@/lib/auth";

/**
 * Self-healing auth handler: if a request fails with a server error (the
 * classic case is a dead cached Mongo connection — "Topology is closed"),
 * rebuild the auth instance with a fresh Mongo client and retry once.
 * A transient Atlas hiccup therefore never turns into "login is broken".
 */
async function handle(req: Request): Promise<Response> {
  const retryReq = req.clone();
  const first = await toNextJsHandler(getAuth().handler)[req.method as "GET" | "POST"](req);
  if (first.status < 500) return first;
  return toNextJsHandler(resetAuth().handler)[req.method as "GET" | "POST"](retryReq);
}

export const GET = handle;
export const POST = handle;
