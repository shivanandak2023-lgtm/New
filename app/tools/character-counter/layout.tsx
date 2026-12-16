import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Character Counter - Free Online | CalcTools",
  description: "Count characters, words, sentences with platform limit tracking",
  alternates: { canonical: "https://icalctools.com/tools/character-counter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
