
import { createClient } from "@aws-amplifygen3/backend-client-js";

const backendUrl = process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_URL;
const publishableKey = process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_PUBLISHABLE_KEY;

export function getAmplifyClient() {
  if (!backendUrl || !publishableKey) {
    throw new Error(
      "Amplify backend configuration is missing. Check your public environment variables."
    );
  }

  return createClient(backendUrl, publishableKey);
}
