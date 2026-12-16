import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Morse Code Translator - Free Online | CalcTools",
  description: "Convert text to Morse code and back with audio playback and reference chart",
  alternates: { canonical: "https://icalctools.com/tools/morse-code-translator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
