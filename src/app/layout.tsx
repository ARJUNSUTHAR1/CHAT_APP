import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Chat & Call App",
  description: "Modern chat and video call application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className="min-h-screen bg-gradient-to-r from-gray-800 to-gray-300 font-sans antialiased"
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
