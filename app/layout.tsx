import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jackie Jeans — Find Your Perfect Fit",
  description:
    "Answer a few quick questions and we'll build your perfect denim fit profile.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#2c4d7a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-cream font-sans antialiased">
        <div className="mx-auto flex min-h-screen max-w-md flex-col px-5 py-6 sm:max-w-lg">
          {children}
        </div>
      </body>
    </html>
  );
}
