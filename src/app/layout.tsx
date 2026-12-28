import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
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

const description = "Software, built to order. Yash Raj Sharma designs and engineers products with the patience of a coachbuilder.";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "Yash Raj Sharma | Software, built to order",
  description,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Yash Raj Sharma",
    title: "Yash Raj Sharma | Software, built to order",
    description,
    images: [{ url: "/projects/subwave-dashboard.webp", alt: "SUB/WAVE, a live radio platform built by Yash Raj Sharma" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yash Raj Sharma | Software, built to order",
    description,
    images: ["/projects/subwave-dashboard.webp"],
  },
  keywords: ["Yash Raj Sharma", "product engineer", "full-stack developer", "applied AI", "Django", "Next.js", "TypeScript", "Python"],
};

export const viewport: Viewport = { themeColor: "#0b0c0e", colorScheme: "dark" };

// The opening plays once per visit. Runs before first paint, so a return visit never sees the curtain.
const introScript = `try{if(sessionStorage.getItem("yrs-intro"))document.documentElement.classList.add("intro-seen");sessionStorage.setItem("yrs-intro","1")}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geist.variable} ${geistMono.variable} ${archivo.variable}`}>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <noscript><style>{`.mask-inner,.reveal,.manifesto-text span{opacity:1!important;transform:none!important}`}</style></noscript>
        {children}
      </body>
    </html>
  );
}
