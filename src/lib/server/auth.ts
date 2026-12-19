
import "server-only";

import { cookies } from "next/headers";
import { createServerAuth } from "@aws-amplifygen3/auth-js/server";

export class UnauthorizedError extends Error {
  constructor(message = "Authentication required") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export async function getCurrentUser(): Promise<{ id: string }> {
  const cookieStore = await cookies();
  const backendUrl = process.env.AMPLIFY_BACKEND_URL;
  const publishableKey =
    process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;

  if (!backendUrl || !publishableKey) {
    throw new Error(
      "Amplify authentication is not configured."
    );
  }

  const auth = createServerAuth({
    baseUrl: `${backendUrl}/auth`,
    publishableKey,
    cookies: cookieStore,
  });

  let result;

  try {
    result = await auth.getUser();
  } catch {
    throw new Error("Unable to verify the authentication session.");
  }

  if (result.error) {
    throw new Error("Unable to verify the authentication session.");
  }

  const userId = result.data.user?.id;

  if (typeof userId !== "string" || !userId.trim()) {
    throw new UnauthorizedError();
  }

  return { id: userId };
}
