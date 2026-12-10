import { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/theme-provider";
import AnimatedBackground from "@/components/animated-background";

import "./globals.css";
import Navbar from "../components/Navbar";
import { Footer } from "../components/Footer";

const geist = localFont({
  src: "./fonts/geist-latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-geist",
  fallback: ["system-ui", "arial"],
});
const geistMono = localFont({
  src: "./fonts/geist-mono-latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-geist-mono",
  fallback: ["ui-monospace", "monospace"],
});

// Icons are provided by the file convention: app/icon.svg (light/dark aware).
export const metadata: Metadata = {
  title: "DevBlog - Blog de Programación",
  description:
    "Blog personal sobre desarrollo web, React, TypeScript, Next.js y más",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${geist.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <AnimatedBackground />
          <Navbar />
          <main className="min-h-screen ">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
