
import "server-only";

import { cookies } from "next/headers";
import { createServerAuth } from "@aws-amplifygen3/auth-js/server";

export class UnauthorizedError extends Error {
  constructor(message = "Authentication required") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export async function getCurrentUser(): Promise<{
  id: string;
  name: string;
  email: string;
}> {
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

  const user = result.data.user;

  if (!user || typeof user.id !== "string" || !user.id.trim()) {
    throw new UnauthorizedError();
  }

  return {
    id: user.id,
    name: user.name?.trim() || "Santa",
    email: user.email?.trim() || "",
  };
}
