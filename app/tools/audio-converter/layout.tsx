import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Audio Converter - Free Online | CalcTools",
  description: "Convert audio files between WAV and WebM formats in your browser",
  alternates: { canonical: "https://icalctools.com/tools/audio-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
