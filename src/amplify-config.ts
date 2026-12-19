
import { createClient } from "@aws-amplifygen3/backend-client-js";

const backendUrl = process.env.AMPLIFY_BACKEND_URL;
const publishableKey =
  process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;

export function getAmplifyClient() {
  if (!backendUrl || !publishableKey) {
    throw new Error(
      "Amplify backend configuration is missing."
    );
  }

  return createClient(backendUrl, publishableKey, {
    auth: {
      sessionStore: "cookie",
    },
  });
}
