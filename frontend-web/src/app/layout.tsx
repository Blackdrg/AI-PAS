import type { Metadata } from "next";
import { Inter, Roboto_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";

const geistSans = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Roboto_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Revenue Engine for Real Estate | Close 30% More Deals Automatically",
  description: "AI that responds to every property inquiry within 30 seconds, qualifies leads, and follows up automatically. Real estate agents increase conversion by 25-40%.",
  keywords: "real estate CRM, lead management, WhatsApp automation, AI lead scoring, property sales, Mumbai real estate, Bangalore property, India",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
  themeColor: "#2563EB",
  openGraph: {
    title: "AI Revenue Engine for Real Estate",
    description: "Close 30% more deals automatically with AI-powered WhatsApp automation",
    type: "website",
    locale: "en_IN",
    siteName: "AI Revenue Engine"
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Revenue Engine for Real Estate",
    description: "Increase lead conversion by 25-40% using AI automation"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900 text-gray-900 dark:text-white min-h-screen`}
      >
        <ThemeProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
