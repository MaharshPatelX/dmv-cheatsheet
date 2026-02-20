import type { Metadata } from "next";
import "./globals.css";
import { StateProvider } from "@/components/state-provider";

export const metadata: Metadata = {
  title: "DMV Cheat Sheet 2026",
  description:
    "Study guide for the DMV driving permit & license exam — all 50 states.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="antialiased">
        <StateProvider>{children}</StateProvider>
      </body>
    </html>
  );
}
