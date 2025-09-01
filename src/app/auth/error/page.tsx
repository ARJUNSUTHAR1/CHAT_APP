"use client";

import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function AuthError() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  let errorMessage = "An error occurred during authentication.";

  if (error === "OAuthAccountNotLinked") {
    errorMessage =
      "This email is already associated with another account. Please sign in using the original provider.";
  } else if (error === "EmailSignin") {
    errorMessage =
      "Failed to send verification email. Please try again later.";
  } else if (error === "Verification") {
    errorMessage =
      "The verification link is invalid or has expired. Please try signing in again.";
  } else if (error === "AccessDenied") {
    errorMessage = "Access denied. You are not authorized to access this resource.";
  }

  return (
    <div className="flex flex-col items-center justify-center space-y-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
        <AlertTriangle className="h-10 w-10 text-red-600" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight">Authentication Error</h1>
      <p className="text-center text-gray-500 max-w-sm">{errorMessage}</p>
      <Button asChild className="mt-4">
        <Link href="/auth/signin">Back to Sign In</Link>
      </Button>
    </div>
  );
} 