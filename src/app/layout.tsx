import type { Metadata } from "next";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Footer from "@/components/shared/Footer";
import BechedawAssistantWidget from "@/components/shared/BechedawAssistantWidget";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Bechedaw.com | Verified Community Buy & Sell Marketplace",
    template: "%s | Bechedaw.com",
  },
  description:
    "Buy and sell pre-owned goods safely in your community with admin-verified sellers, moderated listings, and secure online payments.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="flex min-h-full flex-col bg-white font-sans text-slate-950">
        <main className="flex-1">{children}</main>
        <Footer />
        <BechedawAssistantWidget />
        <ToastContainer position="top-right" autoClose={3000} />
      </body>
    </html>
  );
}