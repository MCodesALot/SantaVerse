
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser, UnauthorizedError } from "@/lib/server/auth";

async function RequireAuthentication({
  children,
}: {
  children: React.ReactNode;
}) {
  try {
    await getCurrentUser();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      redirect("/login?next=%2Fcreate");
    }

    throw error;
  }

  return children;
}

export default function CreateLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense fallback={null}>
      <RequireAuthentication>{children}</RequireAuthentication>
    </Suspense>
  );
}
