import "@fontsource/tiro-devanagari-sanskrit/400.css";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/600.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Kaṇṭhastha",
  description: "Recite a Sanskrit verse from memory and see which words you missed.",
};
export const viewport: Viewport = { themeColor: "#26302e" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
