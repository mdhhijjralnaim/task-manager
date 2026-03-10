import type { Metadata } from "next";
import { Lexend_Deca } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { AuthProvider } from "@/hooks/useAuth";

const lexend = Lexend_Deca({ 
  subsets: ["latin"],
  variable: '--font-lexend'
});

export const metadata: Metadata = {
  title: "Task Manager — Professional Task Management",
  description: "A modern, real-time task management system for professional teams.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${lexend.className} antialiased selection:bg-primary/10`}>
        <AuthProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
