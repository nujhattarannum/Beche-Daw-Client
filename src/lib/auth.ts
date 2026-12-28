import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & {
  __authMongoClient?: MongoClient;
};

const client =
  globalForMongo.__authMongoClient ??
  new MongoClient(process.env.MONGODB_URI as string);

if (!globalForMongo.__authMongoClient) {
  globalForMongo.__authMongoClient = client;
}

const db = client.db("bechedaw");

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "user",
      },
      sellerStatus: {
        type: "string",
        defaultValue: "pending",
      },
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [jwt()],
  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60,
    },
  },
});