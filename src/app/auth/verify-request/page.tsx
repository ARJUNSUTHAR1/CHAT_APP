"use client";

import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";
import Link from "next/link";

export default function VerifyRequest() {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-100">
        <Mail className="h-10 w-10 text-gray-900" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight">Check your email</h1>
      <p className="text-center text-gray-500 max-w-sm">
        We sent you a login link. Be sure to check your spam too.
      </p>
      <Button asChild className="mt-4">
        <Link href="/auth/signin">Back to Sign In</Link>
      </Button>
    </div>
  );
} 