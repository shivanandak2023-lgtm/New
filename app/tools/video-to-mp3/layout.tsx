import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Video to MP3 Converter - Free Online | CalcTools",
  description: "Extract audio from any video file in your browser",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/video-to-mp3" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
