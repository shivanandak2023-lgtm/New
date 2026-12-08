import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Speech to Text - Free Online | CalcTools",
  description: "Record your voice and get real-time transcript with language support",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/speech-to-text" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
