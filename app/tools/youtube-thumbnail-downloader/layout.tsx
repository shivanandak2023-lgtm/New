import { Metadata } from "next";

export const metadata: Metadata = {
  title: "YouTube Thumbnail Downloader - Free Online | CalcTools",
  description: "Download YouTube video thumbnails in all sizes — default, medium, high, standard, max resolution",
  alternates: { canonical: "https://icalctools.com/tools/youtube-thumbnail-downloader" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
