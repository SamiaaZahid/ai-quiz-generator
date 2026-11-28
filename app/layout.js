import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "AI Quiz Generator — Monochrome Edition",
  description:
    "Generate structured, high-contrast quizzes from any topic, study notes, or PDF/TXT document using Google Gemini.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#FFFFFF] text-[#1A1A1A]"
      >
        <Navbar />
        <main className="flex-1 w-full">{children}</main>
        <Footer />
      </body>
    </html>
  );
}