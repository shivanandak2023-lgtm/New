import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Truth or Dare - Free Online | CalcTools",
  description: "Party game with 200+ truths and dares in multiple categories",
  alternates: { canonical: "https://icalctools.com/tools/truth-or-dare" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
