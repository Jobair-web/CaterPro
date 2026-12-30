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
const globalForMongo = globalThis as unknown as { __caterproMongo?: MongoClient };

function getMongoClient(): MongoClient {
  if (!globalForMongo.__caterproMongo) {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/caterpro";
    globalForMongo.__caterproMongo = new MongoClient(uri, {
      // Generous timeouts: a single slow Atlas connection must not poison the
      // cached client ("Topology is closed") and break every later sign-in.
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
      maxPoolSize: 10,
    });
  }
  return globalForMongo.__caterproMongo;
}

const client = getMongoClient();
const db = client.db(); // database name comes from MONGODB_URI path

export const auth = betterAuth({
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

export type Session = typeof auth.$Infer.Session;
