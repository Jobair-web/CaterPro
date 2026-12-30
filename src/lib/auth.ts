import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

/**
 * BetterAuth server config (runs inside Next.js).
 * The MongoClient is created lazily and never connects at import time,
 * so `next build` succeeds without a live MongoDB / Google credentials.
 */
function createMongoClient(): MongoClient {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/caterpro";
  return new MongoClient(uri, {
    // Generous timeouts: Atlas (free tier) can take several seconds to accept
    // a fresh connection from a cold serverless instance.
    serverSelectionTimeoutMS: 20000,
    connectTimeoutMS: 15000,
    maxPoolSize: 10,
  });
}

function createAuth() {
  const client = createMongoClient();
  const db = client.db(); // database name comes from MONGODB_URI path
  const instance = betterAuth({
  appName: "CaterPro",
  baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || undefined,
  secret: process.env.BETTER_AUTH_SECRET || "caterpro-dev-secret-change-in-production",
  database: mongodbAdapter(db, { client, transaction: false }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "placeholder-google-client-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "placeholder-google-client-secret",
    },
  },
  user: {
    additionalFields: {
      // role is NEVER settable at registration (input: false); admins promote via the API.
      role: { type: "string", required: false, defaultValue: "customer", input: false },
      isActive: { type: "boolean", required: false, defaultValue: true, input: false },
      phone: { type: "string", required: false, input: true },
      // No defaultValue: the Mongo adapter stores json defaults as the string
      // "{}", which breaks Mongoose nested-object validation on the server.
      businessProfile: { type: "json", required: false, input: false },
      wishlist: { type: "string[]", required: false, defaultValue: [], input: false },
    },
  },
  plugins: [
    jwt({
      jwt: {
        expirationTime: "1h",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as { role?: string }).role ?? "customer",
          isActive: (user as { isActive?: boolean }).isActive ?? true,
          phone: (user as { phone?: string }).phone ?? null,
        }),
      },
    }),
    nextCookies(),
  ],
  });
  return { instance, client };
}

type AuthBundle = ReturnType<typeof createAuth>;
const globalForAuth = globalThis as unknown as { __caterproAuth?: AuthBundle };

export function getAuth() {
  if (!globalForAuth.__caterproAuth) globalForAuth.__caterproAuth = createAuth();
  return globalForAuth.__caterproAuth.instance;
}

/**
 * Self-healing reset: if the cached Mongo client ever dies
 * ("MongoTopologyClosedError: Topology is closed"), throw it away and build a
 * fresh auth instance instead of failing every sign-in until redeploy.
 */
export function resetAuth() {
  const old = globalForAuth.__caterproAuth;
  globalForAuth.__caterproAuth = createAuth();
  if (old) void old.client.close().catch(() => undefined);
  return globalForAuth.__caterproAuth.instance;
}

export const auth = getAuth();

export type Session = typeof auth.$Infer.Session;
