"use client";

import React from "react";
import { Sidebar } from "@/components/sidebar";
import { useAppStore } from "@/store/useStore";
import { useSocket } from "@/hooks/useSocket";
import { Toaster } from "@/components/ui/toaster";
import { CallOverlay } from "@/components/call/call-overlay";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Initialize socket connection
  useSocket();
  const { callState } = useAppStore();

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-auto pl-0 md:pl-64">
        <div className="container bg-gradient-to-r from-gray-800 to-gray-300 mx-auto p-4 md:p-6 max-w-7xl">
          {children}
        </div>
      </main>
      
      {callState.isInCall && <CallOverlay />}
    </div>
  );
} 