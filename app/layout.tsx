import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EventStream",
  description: "Live event streaming platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv" className="h-full">
      <body className="min-h-full flex flex-col bg-gray-950 text-white">{children}</body>
    </html>
  );
}
