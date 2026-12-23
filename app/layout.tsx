import localFont from "next/font/local";
import type { Viewport } from "next";
import "./globals.css";

const display = localFont({
  variable: "--display",
  src: [
    { path: "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2", weight: "500" },
    { path: "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2", weight: "500", style: "italic" },
  ],
  adjustFontFallback: "Times New Roman",
});
const body = localFont({
  variable: "--body",
  src: "../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  weight: "100 900",
});

export const viewport: Viewport = {
  width: "device-width", initialScale: 1, themeColor: "#291822",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={display.variable + " " + body.variable}>
      <body>{children}</body>
    </html>
  );
}
