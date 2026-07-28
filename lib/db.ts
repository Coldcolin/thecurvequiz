import mongoose from "mongoose";

declare global {
  var _mongooseConnPromise: Promise<typeof mongoose> | undefined;
}

/**
 * Connects lazily — only when a request handler actually calls this — so
 * `next build`'s static analysis never needs a reachable database. Caches
 * the connection promise on `globalThis` to survive Next.js dev hot-reload,
 * which would otherwise create a new connection on every module reload.
 */
export function connectToDatabase(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Add it to .env.local.");
  }

  if (!global._mongooseConnPromise) {
    global._mongooseConnPromise = mongoose.connect(uri);
  }

  return global._mongooseConnPromise;
}
