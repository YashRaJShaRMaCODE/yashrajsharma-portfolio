import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Nav } from "../components/chrome";
import Footer from "../components/footer";
import { meta } from "../lib/meta";
import { siteUrl } from "../lib/site";

const geist = localFont({
  src: "../../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  variable: "--f-sans",
  display: "swap",
  weight: "100 900",
});

const geistMono = localFont({
  src: "../../node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2",
  variable: "--f-mono",
  display: "swap",
  weight: "100 900",
});

// Archivo with its width axis: the wide cut gives the name its coachbuilt stance.
const archivo = localFont({
  src: "../../node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2",
  variable: "--f-display",
  display: "swap",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

export const metadata: Metadata = {
  ...meta("Yash Raj Sharma, product engineer | Software, built to order", "Software, built to order. Yash Raj Sharma designs and engineers products with the patience of a coachbuilder.", "/", "home"),
  metadataBase: siteUrl,
  robots: { index: true, follow: true },
  keywords: ["Yash Raj Sharma", "product engineer", "full-stack developer", "applied AI", "Django", "Next.js", "TypeScript", "Python"],
};

export const viewport: Viewport = { themeColor: "#0d0e0f", colorScheme: "dark light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html className={`${geist.variable} ${geistMono.variable} ${archivo.variable}`} lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Nav />
        {children}
        <Footer />
      </body>
    </html>
  );
}
