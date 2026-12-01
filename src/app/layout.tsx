import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AddisExpress — Local Delivery & Ordering",
  description:
    "Fast mobile-first local delivery for fresh food, groceries, and daily essentials in Ethiopian Birr (ETB).",
  appleWebApp: {
    capable: true,
    title: "AddisExpress",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icons/icon-192x192.png",
    apple: "/icons/icon-192x192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#10b981",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full w-full max-w-full overflow-x-hidden bg-slate-50 text-slate-950 font-sans selection:bg-emerald-200 selection:text-emerald-950">
        {children}
      </body>
    </html>
  );
}
