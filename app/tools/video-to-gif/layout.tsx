import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Video to GIF - Free Online | CalcTools",
  description: "Extract frames from video and convert to animated WebM or PNG sequence",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/video-to-gif" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
