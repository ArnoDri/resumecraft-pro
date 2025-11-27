import { AuthConfig } from "convex/server";

export default {
  providers: [
    {
      // Use the exact domain provided by the user
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN || "https://xxx.clerk.accounts.dev",
      applicationID: "convex",
    },
  ],
} satisfies AuthConfig;