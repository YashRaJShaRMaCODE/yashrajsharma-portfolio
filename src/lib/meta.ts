import type { Metadata } from "next";

/** Title, description and share picture for one page. */
export function meta(title: string, description: string, path: string, image: string): Metadata {
  const images = [{ url: `/og/${image}.jpg`, width: 1200, height: 630, alt: "A hand-built car in a studio" }];
  return {
    title, description, alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName: "Yash Raj Sharma", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
