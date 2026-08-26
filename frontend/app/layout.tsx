import type { Metadata } from "next";
import { Inter, Dancing_Script } from "next/font/google";
import "./globals.css";
import { AuthModalProvider } from "@/lib/AuthModalContext";
import { AuthProvider } from "@/lib/AuthContext";
import AuthModal from "./components/AuthModal";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const script = Dancing_Script({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Home Holiday Hunt",
  description:
    "Discover beautifully decorated homes, plan your holiday tour, share the magic, and make memories that last a lifetime.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        className={`${inter.variable} ${script.variable} antialiased`}
      >
        <AuthProvider>
          <AuthModalProvider>
            {children}
            <AuthModal />
          </AuthModalProvider>
        </AuthProvider>
      </body>
    </html>
  );
}