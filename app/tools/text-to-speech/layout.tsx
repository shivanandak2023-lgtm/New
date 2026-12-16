import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Text to Speech - Free Online | CalcTools",
  description: "Convert text to speech with voice selection, speed and pitch controls",
  alternates: { canonical: "https://icalctools.com/tools/text-to-speech" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
