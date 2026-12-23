import { betterAuth} from "better-auth";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db("bechedaw");

export const auth = betterAuth({
  database: mongodbAdapter(db,
    {client
}),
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
        defaultValue: "approved",
      },
    },
  },
    socialProviders: { 
    google: { 
      clientId: process.env.GOOGLE_CLIENT_ID as string, 
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string, 
    }, 
  }, 
  plugins:[jwt()],
  session:{
    cookieCache:{
      enable : true,
      strategy: 'jwt',
      maxAge:7*24*60*60
    }
  }
});